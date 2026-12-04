const express = require("express");
const router = express.Router();
const ErrorHandler = require("../utils/ErrorHandler");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const { isAuthenticated, isSeller, isAdmin } = require("../middleware/auth");
const Order = require("../model/order");
const Shop = require("../model/shop");
const Product = require("../model/product");
const sendMail = require("../utils/sendMail");

// create new order
router.post(
  "/create-order",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { cart, shippingAddress, user, totalPrice, paymentInfo } = req.body;

      //   group cart items by shopId
      const shopItemsMap = new Map();

      for (const item of cart) {
        const shopId = item.shopId;
        if (!shopItemsMap.has(shopId)) {
          shopItemsMap.set(shopId, []);
        }
        shopItemsMap.get(shopId).push(item);
      }

      // create an order for each shop
      const orders = [];

      for (const [shopId, items] of shopItemsMap) {
        const order = await Order.create({
          cart: items,
          shippingAddress,
          user,
          totalPrice,
          paymentInfo,
        });
        orders.push(order);
      }

      res.status(201).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get all orders of user
router.get(
  "/get-all-orders/:userId",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const orders = await Order.find({ "user._id": req.params.userId }).sort({
        createdAt: -1,
      });

      res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// buyer confirm receipt (order must be Delivered or Received; sets status to Completed)
router.put(
  "/confirm-receipt/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return next(new ErrorHandler("Order not found", 404));
      if (order.user._id.toString() !== req.user._id.toString()) {
        return next(new ErrorHandler("Not your order", 403));
      }
      if (order.status !== "Delivered" && order.status !== "Received") {
        return next(new ErrorHandler("Only orders marked as delivered/arrived can be confirmed. Confirm after you receive the package.", 400));
      }
      order.status = "Completed";
      if (order.paymentInfo?.type === "Cash On Delivery") {
        order.paymentInfo.status = "Succeeded";
      }
      await order.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, order, message: "Receipt confirmed." });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get COD order for "pay now" (buyer must own it and it must be unpaid)
router.get(
  "/get-cod-order-to-pay/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return next(new ErrorHandler("Order not found", 404));
      }
      if (order.user._id.toString() !== req.user._id.toString()) {
        return next(new ErrorHandler("Not your order", 403));
      }
      if (order.paymentInfo?.type !== "Cash On Delivery") {
        return next(new ErrorHandler("This order is not Cash on Delivery", 400));
      }
      if (order.paymentInfo?.status === "Succeeded") {
        return next(new ErrorHandler("Order already paid", 400));
      }
      if (order.status !== "Delivered") {
        return next(new ErrorHandler("Order not yet delivered", 400));
      }
      res.status(200).json({
        success: true,
        order,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// mark COD order as paid after successful Stripe payment
router.put(
  "/order-mark-paid/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return next(new ErrorHandler("Order not found", 404));
      }
      if (order.user._id.toString() !== req.user._id.toString()) {
        return next(new ErrorHandler("Not your order", 403));
      }
      if (order.paymentInfo?.type !== "Cash On Delivery") {
        return next(new ErrorHandler("This order is not Cash on Delivery", 400));
      }
      if (order.paymentInfo?.status === "Succeeded") {
        return next(new ErrorHandler("Order already paid", 400));
      }
      const { paymentIntentId } = req.body;
      if (!paymentIntentId) {
        return next(new ErrorHandler("Payment intent id required", 400));
      }
      order.paymentInfo = {
        id: paymentIntentId,
        status: "Succeeded",
        type: "Credit Card",
      };
      order.paidAt = new Date();
      await order.save({ validateBeforeSave: false });

      // Credit seller balance (one order = one shop per create-order logic)
      const shopId = order.cart && order.cart[0] && order.cart[0].shopId;
      if (shopId) {
        const shop = await Shop.findById(shopId);
        if (shop) {
          const serviceCharge = order.totalPrice * 0.1;
          const amount = order.totalPrice - serviceCharge;
          shop.availableBalance = (shop.availableBalance || 0) + amount;
          await shop.save({ validateBeforeSave: false });
          try {
            await sendMail({
              email: shop.email,
              subject: "Order paid – Cash on Delivery",
              message: `Hello ${shop.name}, the buyer has completed payment for order #${order._id.toString().slice(-8)}. Amount: $${order.totalPrice}. The order is now paid.`,
            });
          } catch (err) {
            // do not fail the request if email fails
          }
        }
      }

      res.status(200).json({
        success: true,
        order,
        message: "Order marked as paid",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get all orders of seller
router.get(
  "/get-seller-all-orders/:shopId",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const orders = await Order.find({
        "cart.shopId": req.params.shopId,
      }).sort({
        createdAt: -1,
      });

      res.status(200).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update order status for seller    ---------------(product)
router.put(
  "/update-order-status/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);

      if (!order) {
        return next(new ErrorHandler("Order not found with this id", 400));
      }
      if (req.body.status === "Transferred to delivery partner") {
        order.cart.forEach(async (o) => {
          await updateOrder(o._id, o.qty);
        });
      }

      order.status = req.body.status;

      if (req.body.status === "Delivered") {
        const tracking = req.body.trackingNumber && String(req.body.trackingNumber).trim();
        if (!tracking) {
          return next(new ErrorHandler("Please enter the logistics / tracking number when marking as delivered.", 400));
        }
        order.trackingNumber = tracking;
        order.deliveredAt = Date.now();
        if (order.paymentInfo?.type !== "Cash On Delivery") {
          order.paymentInfo.status = "Succeeded";
        }
        const serviceCharge = order.totalPrice * 0.1;
        await updateSellerInfo(order.totalPrice - serviceCharge);
      }

      if (req.body.status === "Received") {
        const tracking = req.body.trackingNumber && String(req.body.trackingNumber).trim();
        if (!tracking) {
          return next(new ErrorHandler("Please enter the logistics / tracking number when marking as arrived (Received).", 400));
        }
        order.trackingNumber = tracking;
        if (!order.deliveredAt) order.deliveredAt = Date.now();
        order.paymentInfo.status = "Succeeded";
      }

      // "Completed" = order fully done (e.g. COD: delivered + buyer paid; no extra balance change)
      if (req.body.status === "Completed") {
        // Optional: ensure deliveredAt set if not already
        if (!order.deliveredAt) order.deliveredAt = Date.now();
      }

      await order.save({ validateBeforeSave: false });

      res.status(200).json({
        success: true,
        order,
      });

      async function updateOrder(id, qty) {
        const product = await Product.findById(id);

        product.stock -= qty;
        product.sold_out += qty;

        await product.save({ validateBeforeSave: false });
      }

      async function updateSellerInfo(amount) {
        const seller = await Shop.findById(req.seller.id);

        seller.availableBalance = amount;

        await seller.save();
      }
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// Refund: direct refund when goods have not arrived (no return)
const NOT_ARRIVED = ["Processing", "Shipping", "Transferred to delivery partner", "On the way"];
router.put(
  "/request-refund/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return next(new ErrorHandler("Order not found", 404));
      if (order.user._id.toString() !== req.user._id.toString()) {
        return next(new ErrorHandler("Not your order", 403));
      }
      if (!NOT_ARRIVED.includes(order.status)) {
        return next(new ErrorHandler("Refund is only for orders where goods have not arrived. Use Return for delivered orders.", 400));
      }
      order.status = "Refund requested";
      await order.save({ validateBeforeSave: false });
      res.status(200).json({
        success: true,
        order,
        message: "Refund requested. Seller will process the refund.",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// Return: only after delivery, buyer must ship product back
const ARRIVED = ["Delivered", "Received", "Completed"];
router.put(
  "/order-refund/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return next(new ErrorHandler("Order not found", 404));
      if (order.user._id.toString() !== req.user._id.toString()) {
        return next(new ErrorHandler("Not your order", 403));
      }
      if (!ARRIVED.includes(order.status)) {
        return next(new ErrorHandler("Return is only for orders already delivered. Use Refund for orders not yet arrived.", 400));
      }
      order.status = "Return requested";
      order.returnReason = req.body.returnReason ? String(req.body.returnReason).trim() : undefined;
      order.returnRequestedAt = new Date();
      await order.save({ validateBeforeSave: false });
      res.status(200).json({
        success: true,
        order,
        message: "Return requested. Please ship the product back and submit return tracking.",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// buyer submit return tracking number (after shipping product back)
router.put(
  "/order-return-tracking/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return next(new ErrorHandler("Order not found", 404));
      if (order.user._id.toString() !== req.user._id.toString()) {
        return next(new ErrorHandler("Not your order", 403));
      }
      if (order.status !== "Return requested") {
        return next(new ErrorHandler("Only orders with return requested can submit return tracking.", 400));
      }
      const tracking = req.body.returnTrackingNumber && String(req.body.returnTrackingNumber).trim();
      if (!tracking) {
        return next(new ErrorHandler("Return tracking number is required.", 400));
      }
      order.returnTrackingNumber = tracking;
      order.status = "Return shipped";
      await order.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, order, message: "Return tracking saved. Waiting for seller to confirm receipt." });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// seller: confirm return received (Return shipped → Return received); then refund is allowed
router.put(
  "/order-return-received/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return next(new ErrorHandler("Order not found", 404));
      const shopId = order.cart?.[0]?.shopId?.toString();
      if (!shopId || shopId !== req.seller._id.toString()) {
        return next(new ErrorHandler("Not your shop order", 403));
      }
      if (order.status !== "Return shipped") {
        return next(new ErrorHandler("Only return shipped orders can be confirmed as received.", 400));
      }
      order.status = "Return received";
      await order.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, order, message: "Return received. You can now process the refund." });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// seller: process refund (money) — only when Return received (or legacy Processing refund)
router.put(
  "/order-refund-success/:id",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);

      if (!order) {
        return next(new ErrorHandler("Order not found with this id", 400));
      }

      const shopId = order.cart?.[0]?.shopId?.toString();
      if (!shopId || shopId !== req.seller._id.toString()) {
        return next(new ErrorHandler("Not your shop order", 403));
      }

      if (req.body.status !== "Refund Success") {
        return next(new ErrorHandler("Invalid status", 400));
      }

      const allowedForRefund = ["Refund requested", "Return received", "Processing refund"];
      if (!allowedForRefund.includes(order.status)) {
        return next(new ErrorHandler("Refund is only allowed for Refund requested or Return received.", 400));
      }

      order.status = "Refund Success";

      await order.save();

      order.cart.forEach(async (o) => {
        await updateOrder(o._id, o.qty);
      });

      res.status(200).json({
        success: true,
        message: "Refund successful!",
      });

      async function updateOrder(id, qty) {
        const product = await Product.findById(id);
        if (!product) return;
        product.stock += qty;
        product.sold_out -= qty;
        await product.save({ validateBeforeSave: false });
      }
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// all orders --- for admin
router.get(
  "/admin-all-orders",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const orders = await Order.find().sort({
        deliveredAt: -1,
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        orders,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// shop sales stats for analytics (day / month / year)
router.get(
  "/shop-sales-stats/:shopId",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const shopId = req.params.shopId;
      if (shopId !== req.seller.id) {
        return next(new ErrorHandler("You can only view your own shop stats.", 403));
      }
      const period = (req.query.period || "day").toLowerCase();
      const now = new Date();
      const match = {
        "cart.shopId": shopId,
        status: { $in: ["Completed", "Delivered", "Received"] },
      };
      if (period === "day") {
        const from = new Date(now);
        from.setDate(from.getDate() - 30);
        match.createdAt = { $gte: from };
      } else if (period === "month") {
        const from = new Date(now.getFullYear(), now.getMonth() - 12, 1);
        match.createdAt = { $gte: from };
      } else {
        const from = new Date(now.getFullYear() - 10, 0, 1);
        match.createdAt = { $gte: from };
      }
      const groupId =
        period === "day"
          ? { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }
          : period === "month"
            ? { $dateToString: { format: "%Y-%m", date: "$createdAt" } }
            : { $dateToString: { format: "%Y", date: "$createdAt" } };
      const agg = await Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: groupId,
            count: { $sum: 1 },
            totalAmount: { $sum: "$totalPrice" },
          },
        },
        { $sort: { _id: 1 } },
      ]);
      const data = agg.map((d) => ({
        label: d._id,
        count: d.count,
        totalAmount: Number(Number(d.totalAmount).toFixed(2)),
      }));
      const totals = await Order.aggregate([
        { $match: { "cart.shopId": shopId, status: { $in: ["Completed", "Delivered", "Received"] } } },
        {
          $group: {
            totalOrders: { $sum: 1 },
            totalRevenue: { $sum: "$totalPrice" },
          },
        },
      ]);
      const totalOrders = totals[0]?.totalOrders || 0;
      const totalRevenue = totals[0] ? Number(Number(totals[0].totalRevenue).toFixed(2)) : 0;
      res.status(200).json({
        success: true,
        period,
        data,
        totalOrders,
        totalRevenue,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
