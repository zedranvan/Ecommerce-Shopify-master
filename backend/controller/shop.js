const express = require("express");
const path = require("path");
const router = express.Router();
const fs = require("fs");
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
const Shop = require("../model/shop");
const { isAuthenticated, isSeller, isAdmin } = require("../middleware/auth");
const { upload } = require("../multer");
const catchAsyncErrors = require("../middleware/catchAsyncErrors");
const ErrorHandler = require("../utils/ErrorHandler");

const sendShopToken = require("../utils/shopToken");

// create shop
router.post("/create-shop", upload.single("file"), async (req, res, next) => {
  try {
    const { email } = req.body;
    const sellerEmail = await Shop.findOne({ email });

    if (sellerEmail) {
      const filename = req.file.filename;
      const filePath = `uploads/${filename}`;
      fs.unlink(filePath, (err) => {
        if (err) {
          console.log(err);
          res.status(500).json({ message: "Error deleting file" });
        }
      });
      return next(new ErrorHandler("User already exists", 400));
    }

    const filename = req.file.filename;
    const fileUrl = path.join(filename);

    const seller = {
      name: req.body.name,
      email: email,
      password: req.body.password,
      avatar: fileUrl,
      address: req.body.address,
      phoneNumber: req.body.phoneNumber,
      zipCode: req.body.zipCode,
    };

    const activationToken = createActivationToken(seller);

    const activationUrl = `http://localhost:3000/seller/activation/${activationToken}`;

    try {
      await sendMail({
        email: seller.email,
        subject: "Activate your Shop",
        message: `Hello ${seller.name}, please click on the link to activate your shop: ${activationUrl}`,
      });
      res.status(201).json({
        success: true,
        message: `please check your email:- ${seller.email} to activate your shop!`,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  } catch (error) {
    return next(new ErrorHandler(error.message, 400));
  }
});

// Admin: create seller directly (no activation email)
router.post(
  "/admin-create-seller",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { name, email, password, address, phoneNumber, zipCode, description } = req.body;
      if (!name || !email || !password || !address || !phoneNumber || zipCode === undefined) {
        return next(new ErrorHandler("Name, email, password, address, phone number and zip code are required.", 400));
      }
      const existing = await Shop.findOne({ email });
      if (existing) {
        return next(new ErrorHandler("A seller with this email already exists.", 400));
      }
      const seller = await Shop.create({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        address: address.trim(),
        phoneNumber: Number(phoneNumber),
        zipCode: Number(zipCode),
        description: description ? description.trim() : "",
        avatar: "default-avatar.png",
      });
      res.status(201).json({
        success: true,
        message: "Seller created successfully. They can log in with the given email and password.",
        seller: { _id: seller._id, name: seller.name, email: seller.email },
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// Admin: update seller
router.put(
  "/admin-update-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.params.id).select("+password");
      if (!seller) return next(new ErrorHandler("Seller not found", 404));
      const { name, email, address, phoneNumber, zipCode, description, newPassword } = req.body;
      if (name !== undefined) seller.name = name.trim();
      if (email !== undefined) {
        const normalized = email.trim().toLowerCase();
        if (normalized !== seller.email) {
          const existing = await Shop.findOne({ email: normalized });
          if (existing) return next(new ErrorHandler("A seller with this email already exists.", 400));
          seller.email = normalized;
        }
      }
      if (address !== undefined) seller.address = address.trim();
      if (phoneNumber !== undefined) seller.phoneNumber = Number(phoneNumber);
      if (zipCode !== undefined) seller.zipCode = Number(zipCode);
      if (description !== undefined) seller.description = description.trim();
      if (newPassword && String(newPassword).trim().length >= 6) seller.password = String(newPassword).trim();
      await seller.save({ validateBeforeSave: false });
      res.status(200).json({
        success: true,
        message: "Seller updated successfully.",
        seller: { _id: seller._id, name: seller.name, email: seller.email },
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// create activation token
const createActivationToken = (seller) => {
  return jwt.sign(seller, process.env.ACTIVATION_SECRET, {
    expiresIn: "5m",
  });
};

// activate user
router.post(
  "/activation",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { activation_token } = req.body;

      const newSeller = jwt.verify(
        activation_token,
        process.env.ACTIVATION_SECRET
      );

      if (!newSeller) {
        return next(new ErrorHandler("Invalid token", 400));
      }
      const { name, email, password, avatar, zipCode, address, phoneNumber } =
        newSeller;

      let seller = await Shop.findOne({ email });

      if (seller) {
        return next(new ErrorHandler("User already exists", 400));
      }

      seller = await Shop.create({
        name,
        email,
        avatar,
        password,
        zipCode,
        address,
        phoneNumber,
      });

      sendShopToken(seller, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// login shop
router.post(
  "/login-shop",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return next(new ErrorHandler("Please provide the all fields!", 400));
      }

      const user = await Shop.findOne({ email }).select("+password");

      if (!user) {
        return next(new ErrorHandler("User doesn't exists!", 400));
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return next(
          new ErrorHandler("Please provide the correct information", 400)
        );
      }

      if (user.banned) {
        return res.status(403).json({
          success: false,
          message: "Your shop has been suspended. You can apply for unban from your account.",
          banned: true,
          unbanRequest: user.unbanRequest,
        });
      }

      sendShopToken(user, 201, res);
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// load shop
router.get(
  "/getSeller",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { seller_token } = req.cookies;
      if (!seller_token) {
        return res
          .status(200)
          .json({ success: false, message: "Please login to continue", seller: null });
      }

      const decoded = jwt.verify(seller_token, process.env.JWT_SECRET_KEY);
      const seller = await Shop.findById(decoded.id);

      if (!seller) {
        return res
          .status(200)
          .json({ success: false, message: "Please login to continue", seller: null });
      }

      return res.status(200).json({ success: true, seller });
    } catch (error) {
      return res
        .status(200)
        .json({ success: false, message: "Please login to continue", seller: null });
    }
  })
);

// log out from shop
router.get(
  "/logout",
  catchAsyncErrors(async (req, res, next) => {
    try {
      res.cookie("seller_token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
      });
      res.status(201).json({
        success: true,
        message: "Log out successful!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// get shop info
router.get(
  "/get-shop-info/:id",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const shop = await Shop.findById(req.params.id);
      res.status(201).json({
        success: true,
        shop,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update shop profile picture
router.put(
  "/update-shop-avatar",
  isSeller,
  upload.single("image"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const existsUser = await Shop.findById(req.seller._id);

      const existAvatarPath = `uploads/${existsUser.avatar}`;

      fs.unlinkSync(existAvatarPath);

      const fileUrl = path.join(req.file.filename);

      const seller = await Shop.findByIdAndUpdate(req.seller._id, {
        avatar: fileUrl,
      });

      res.status(200).json({
        success: true,
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update seller info
router.put(
  "/update-seller-info",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { name, description, address, phoneNumber, zipCode } = req.body;

      const shop = await Shop.findOne(req.seller._id);

      if (!shop) {
        return next(new ErrorHandler("User not found", 400));
      }

      shop.name = name;
      shop.description = description;
      shop.address = address;
      shop.phoneNumber = phoneNumber;
      shop.zipCode = zipCode;

      await shop.save();

      res.status(201).json({
        success: true,
        shop,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// all sellers --- for admin
router.get(
  "/admin-all-sellers",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const sellers = await Shop.find().sort({
        createdAt: -1,
      });
      res.status(201).json({
        success: true,
        sellers,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// delete seller ---admin
router.delete(
  "/delete-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.params.id);

      if (!seller) {
        return next(
          new ErrorHandler("Seller is not available with this id", 400)
        );
      }

      await Shop.findByIdAndDelete(req.params.id);

      res.status(201).json({
        success: true,
        message: "Seller deleted successfully!",
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// --- Admin: ban seller & unban requests ---

router.put(
  "/admin-ban-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.params.id);
      if (!seller) return next(new ErrorHandler("Seller not found", 404));
      const { reason } = req.body;
      seller.banned = true;
      seller.bannedAt = new Date();
      seller.bannedReason = reason || "Violation of platform rules";
      seller.unbanRequest = { status: "", reason: "", requestedAt: null, reviewedAt: null, reviewedBy: "", adminNote: "" };
      await seller.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, seller, message: "Seller banned" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.get(
  "/admin-unban-requests-sellers",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const sellers = await Shop.find({ banned: true, "unbanRequest.status": "pending" })
        .select("name email bannedAt bannedReason unbanRequest createdAt")
        .sort({ "unbanRequest.requestedAt": -1 });
      res.status(200).json({ success: true, sellers });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.put(
  "/admin-approve-unban-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.params.id);
      if (!seller) return next(new ErrorHandler("Seller not found", 404));
      if (seller.unbanRequest?.status !== "pending") return next(new ErrorHandler("No pending unban request", 400));
      seller.banned = false;
      seller.bannedAt = undefined;
      seller.bannedReason = undefined;
      const ur = seller.unbanRequest || {};
      seller.unbanRequest = { status: "approved", reason: ur.reason, requestedAt: ur.requestedAt, reviewedAt: new Date(), reviewedBy: req.user._id.toString(), adminNote: req.body.adminNote || "" };
      await seller.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, seller, message: "Unban approved" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

router.put(
  "/admin-reject-unban-seller/:id",
  isAuthenticated,
  isAdmin("Admin"),
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.params.id);
      if (!seller) return next(new ErrorHandler("Seller not found", 404));
      if (seller.unbanRequest?.status !== "pending") return next(new ErrorHandler("No pending unban request", 400));
      const ur = seller.unbanRequest || {};
      seller.unbanRequest = { status: "rejected", reason: ur.reason, requestedAt: ur.requestedAt, reviewedAt: new Date(), reviewedBy: req.user._id.toString(), adminNote: req.body.adminNote || "" };
      await seller.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, seller, message: "Unban rejected" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// seller: submit unban request (when logged in)
router.post(
  "/submit-unban-request",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.seller._id);
      if (!seller) return next(new ErrorHandler("Seller not found", 404));
      if (!seller.banned) return next(new ErrorHandler("Shop is not banned", 400));
      if (seller.unbanRequest?.status === "pending") return next(new ErrorHandler("You already have a pending unban request", 400));
      const { reason } = req.body;
      seller.unbanRequest = { status: "pending", reason: reason || "", requestedAt: new Date(), reviewedAt: null, reviewedBy: "", adminNote: "" };
      await seller.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, seller, message: "Unban request submitted" });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// banned seller: submit unban by email+password (no login)
router.post(
  "/banned-submit-unban-request",
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { email, password, reason } = req.body;
      if (!email || !password) return next(new ErrorHandler("Email and password required", 400));
      const seller = await Shop.findOne({ email }).select("+password");
      if (!seller) return next(new ErrorHandler("Invalid credentials", 400));
      const valid = await seller.comparePassword(password);
      if (!valid) return next(new ErrorHandler("Invalid credentials", 400));
      if (!seller.banned) return next(new ErrorHandler("Shop is not banned", 400));
      if (seller.unbanRequest?.status === "pending") return next(new ErrorHandler("You already have a pending unban request", 400));
      seller.unbanRequest = { status: "pending", reason: reason || "", requestedAt: new Date(), reviewedAt: null, reviewedBy: "", adminNote: "" };
      await seller.save({ validateBeforeSave: false });
      res.status(200).json({ success: true, message: "Unban request submitted. We will review it shortly." });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// update seller withdraw methods --- sellers
router.put(
  "/update-payment-methods",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { withdrawMethod } = req.body;

      const seller = await Shop.findByIdAndUpdate(req.seller._id, {
        withdrawMethod,
      });

      res.status(201).json({
        success: true,
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// delete seller withdraw merthods --- only seller
router.delete(
  "/delete-withdraw-method/",
  isSeller,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const seller = await Shop.findById(req.seller._id);

      if (!seller) {
        return next(new ErrorHandler("Seller not found with this id", 400));
      }

      seller.withdrawMethod = null;

      await seller.save();

      res.status(201).json({
        success: true,
        seller,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

module.exports = router;
