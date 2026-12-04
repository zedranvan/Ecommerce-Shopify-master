import React, { useEffect, useState } from "react";
import { BsFillBagFill } from "react-icons/bs";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { backend_url, server } from "../server";
import { getBackendProductImageUrl } from "../utils/imageUtils";
import { RxCross1 } from "react-icons/rx";
import { getAllOrdersOfUser } from "../redux/actions/order";
import { useDispatch, useSelector } from "react-redux";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";

const UserOrderDetails = () => {
  const { orders } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [rating, setRating] = useState(1);
  const [messageSellerLoading, setMessageSellerLoading] = useState(false);
  const [confirmReceiptLoading, setConfirmReceiptLoading] = useState(false);
  const [openReturnModal, setOpenReturnModal] = useState(false);
  const [returnReason, setReturnReason] = useState("");
  const [returnTrackingInput, setReturnTrackingInput] = useState("");
  const [returnTrackingLoading, setReturnTrackingLoading] = useState(false);
  const [refundRequestLoading, setRefundRequestLoading] = useState(false);

  const { id } = useParams();

  const confirmReceiptHandler = async () => {
    setConfirmReceiptLoading(true);
    try {
      const res = await axios.put(
        `${server}/order/confirm-receipt/${id}`,
        {},
        { withCredentials: true },
      );
      toast.success(res.data.message || "Receipt confirmed.");
      dispatch(getAllOrdersOfUser(user._id));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to confirm receipt.",
      );
    } finally {
      setConfirmReceiptLoading(false);
    }
  };

  useEffect(() => {
    dispatch(getAllOrdersOfUser(user._id));
  }, [dispatch, user._id]);

  const data = orders && orders.find((item) => item._id === id);

  const reviewHandler = async (type) => {
    try {
      const endpoint =
        type === "product"
          ? "/product/create-new-review"
          : "/event/create-new-review-event";

      const res = await axios.put(
        `${server}${endpoint}`,
        {
          user,
          rating,
          comment,
          productId: selectedItem?._id,
          orderId: id,
        },
        { withCredentials: true },
      );

      toast.success(res.data.message);
      dispatch(getAllOrdersOfUser(user._id));
      setComment("");
      setRating(null);
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("An error occurred. Please try again.");
    }
  };

  const combinedHandler = async () => {
    if (rating > 1) {
      await reviewHandler("product");
      await reviewHandler("event");
    }
  };

  // Refund: goods not arrived yet, direct refund (no return needed)
  const requestRefundHandler = async () => {
    setRefundRequestLoading(true);
    try {
      const res = await axios.put(
        `${server}/order/request-refund/${id}`,
        {},
        { withCredentials: true },
      );
      toast.success(res.data.message);
      dispatch(getAllOrdersOfUser(user._id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Request failed.");
    } finally {
      setRefundRequestLoading(false);
    }
  };

  // Return: after delivery, request return (ship back + submit return tracking)
  const submitReturnRequestHandler = async () => {
    try {
      const res = await axios.put(
        `${server}/order/order-refund/${id}`,
        { returnReason: returnReason.trim() || undefined },
        { withCredentials: true },
      );
      toast.success(res.data.message);
      dispatch(getAllOrdersOfUser(user._id));
      setOpenReturnModal(false);
      setReturnReason("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Request failed.");
    }
  };

  const submitReturnTrackingHandler = async () => {
    const tracking = returnTrackingInput.trim();
    if (!tracking) {
      toast.error("Please enter return tracking number.");
      return;
    }
    setReturnTrackingLoading(true);
    try {
      const res = await axios.put(
        `${server}/order/order-return-tracking/${id}`,
        { returnTrackingNumber: tracking },
        { withCredentials: true },
      );
      toast.success(res.data.message);
      dispatch(getAllOrdersOfUser(user._id));
      setReturnTrackingInput("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save.");
    } finally {
      setReturnTrackingLoading(false);
    }
  };

  const messageSellerHandler = async () => {
    if (!user?._id || !data?.cart?.length) {
      toast.error("Unable to open chat.");
      return;
    }
    const sellerId = data.cart[0].shopId || data.cart[0].shop?._id;
    if (!sellerId) {
      toast.error("Seller info not found for this order.");
      return;
    }
    setMessageSellerLoading(true);
    try {
      const groupTitle = `order-${id}-${user._id}-${sellerId}`;
      const res = await axios.post(
        `${server}/conversation/create-new-conversation`,
        {
          groupTitle,
          userId: user._id,
          sellerId,
        },
        { withCredentials: true },
      );
      const conversationId = res.data.conversation._id;
      navigate(`/inbox?open=${conversationId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to open chat.");
    } finally {
      setMessageSellerLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Delivered":
      case "Received":
      case "Completed":
        return "bg-green-50 text-green-700 border-green-100";
      case "Refund Success":
        return "bg-green-50 text-green-700 border-green-100";
      case "Refund requested":
        return "bg-orange-50 text-orange-700 border-orange-100";
      case "Return requested":
      case "Return shipped":
      case "Return received":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Processing":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Shipping":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      default:
        return "bg-orange-50 text-orange-700 border-orange-100";
    }
  };

  const goodsNotArrived = [
    "Processing",
    "Shipping",
    "Transferred to delivery partner",
    "On the way",
  ].includes(data?.status);
  const goodsArrived = ["Delivered", "Received", "Completed"].includes(
    data?.status,
  );

  return (
    <div className="py-8 px-4 800px:px-10 min-h-screen font-Poppins bg-slate-50/30">
      <div className="max-w-[1200px] mx-auto">
        {/* Header Section */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <BsFillBagFill size={24} />
          </div>
          <div>
            <h1 className="text-[24px] font-[800] text-slate-900">
              Order Details
            </h1>
            <p className="text-slate-400 text-[13px]">
              Track your shipment and manage your purchase.
            </p>
          </div>
        </div>

        {/* Cash on Delivery: remind buyer to pay when seller marked as Delivered */}
        {data?.paymentInfo?.type === "Cash On Delivery" &&
          (data?.status === "Delivered" || data?.status === "Received") &&
          data?.paymentInfo?.status !== "Succeeded" && (
            <div className="mb-8 p-5 rounded-2xl bg-amber-50 border-2 border-amber-200 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 text-[20px] font-[800]">
                !
              </div>
              <div className="flex-1">
                <h3 className="text-[16px] font-[800] text-amber-900 mb-1">
                  Please complete your payment
                </h3>
                <p className="text-amber-800 text-[14px] mb-3">
                  The seller has marked this order as delivered. Pay the agreed
                  amount (${data?.totalPrice}) online now, or pay the seller in
                  person.
                </p>
                <button
                  type="button"
                  onClick={() => navigate(`/payment?payOrder=${data._id}`)}
                  className="px-5 py-2.5 bg-slate-900 text-white text-[14px] font-[700] rounded-xl hover:bg-indigo-600 transition-all"
                >
                  Pay now online
                </button>
              </div>
            </div>
          )}

        <div className="grid grid-cols-1 1000px:grid-cols-3 gap-8">
          {/* Left Column: Order info and items */}
          <div className="1000px:col-span-2 space-y-8">
            {/* Order Meta Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-slate-400 text-[12px] uppercase font-[700] tracking-wider block mb-1">
                    Status
                  </span>
                  <span
                    className={`px-4 py-1.5 rounded-full text-[12px] font-[800] uppercase border ${getStatusStyle(data?.status)}`}
                  >
                    {data?.status}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 text-[12px] uppercase font-[700] tracking-wider block mb-1">
                    Order ID
                  </span>
                  <span className="text-slate-900 font-[800]">
                    #{data?._id}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 text-[12px] uppercase font-[700] tracking-wider block mb-1">
                    Placed On
                  </span>
                  <span className="text-slate-900 font-[800]">
                    {data?.createdAt?.slice(0, 10)}
                  </span>
                </div>
              </div>
            </div>

            {/* Items Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <h3 className="text-[18px] font-[800] text-slate-900">
                  Ordered Items
                </h3>
                <button className="text-[13px] font-[700] text-indigo-600 hover:text-indigo-800">
                  Support?
                </button>
              </div>
              <div className="p-6 space-y-6">
                {data?.cart.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-col 500px:flex-row 500px:items-center gap-4 group"
                  >
                    <div className="w-24 h-24 bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 flex-shrink-0">
                      <img
                        src={getBackendProductImageUrl(
                          backend_url,
                          item.images?.[0],
                        )}
                        onError={(e) => {
                          e.target.src = "/default-product.svg";
                        }}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="flex-1">
                      <h5 className="text-slate-900 font-[700] text-[17px] group-hover:text-indigo-600 transition-colors line-clamp-1">
                        {item.name}
                      </h5>
                      <p className="text-slate-400 text-[14px] mt-1">
                        Price:{" "}
                        <span className="text-slate-700 font-[600]">
                          ${item.discountPrice}
                        </span>{" "}
                        x {item.qty}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-slate-900 font-[800] text-[18px]">
                        ${(item.discountPrice * item.qty).toFixed(2)}
                      </span>
                      {!item.isReviewed &&
                        (data?.status === "Delivered" ||
                          data?.status === "Received" ||
                          data?.status === "Completed") && (
                          <button
                            className="px-4 py-1.5 bg-indigo-50 text-indigo-700 text-[11px] font-[800] rounded-full border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm shadow-indigo-100"
                            onClick={() => {
                              setOpen(true);
                              setSelectedItem(item);
                            }}
                          >
                            Rate Product
                          </button>
                        )}
                      {item.isReviewed && (
                        <span className="text-green-500 text-[11px] font-[700] flex items-center gap-1">
                          <AiFillStar /> Reviewed
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-slate-50 p-6 flex items-center justify-between border-t border-slate-100">
                <h5 className="text-slate-600 font-[700] uppercase tracking-wider text-[12px]">
                  Order Total
                </h5>
                <h4 className="text-[24px] font-[900] text-slate-900">
                  ${data?.totalPrice}
                </h4>
              </div>
            </div>
          </div>

          {/* Right Column: Address and Actions */}
          <div className="space-y-8">
            {/* Delivery Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <BsFillBagFill size={80} />
              </div>
              <h3 className="text-[18px] font-[800] text-slate-900 mb-6 border-b border-slate-50 pb-4">
                Shipping Information
              </h3>

              <div className="space-y-6 relative z-10">
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  <p className="text-slate-900 font-[800] text-[16px] mb-2">
                    {data?.user?.name}
                  </p>
                  <p className="text-slate-600 text-[14px] leading-relaxed">
                    {data?.shippingAddress.address1}{" "}
                    {data?.shippingAddress.address2}
                    <br />
                    {data?.shippingAddress.city},{" "}
                    {data?.shippingAddress.country}
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-200/60 text-[14px]">
                    <p className="flex justify-between mb-1">
                      <span className="text-slate-400 font-[600]">Phone:</span>
                      <span className="text-slate-900 font-[700]">
                        {data?.user?.phoneNumber}
                      </span>
                    </p>
                  </div>
                </div>

                {data?.trackingNumber && (
                  <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-100">
                    <span className="text-indigo-600 text-[11px] uppercase font-[700] tracking-wider block mb-2">
                      Logistics / Tracking number
                    </span>
                    <p className="text-slate-900 font-[700] text-[15px] break-all">
                      {data.trackingNumber}
                    </p>
                    <p className="text-slate-500 text-[12px] mt-2">
                      Verify this number on your package, then confirm receipt
                      below.
                    </p>
                  </div>
                )}

                <div>
                  <span className="text-slate-400 text-[11px] uppercase font-[700] tracking-wider block mb-2">
                    Payment Info
                  </span>
                  <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between border border-slate-100">
                    <span className="text-slate-600 text-[14px] font-[600]">
                      Status
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-[800] uppercase border ${data?.paymentInfo?.status === "Succeeded" ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"}`}
                    >
                      {data?.paymentInfo?.status
                        ? data?.paymentInfo?.status
                        : "Not Paid"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <h3 className="text-[18px] font-[800] text-slate-900 mb-6 border-b border-slate-50 pb-4">
                Actions
              </h3>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={messageSellerHandler}
                  disabled={messageSellerLoading}
                  className="w-full h-[55px] bg-slate-900 text-white font-[800] rounded-2xl hover:bg-slate-800 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {messageSellerLoading ? "Opening chat…" : "Message Seller"}
                </button>

                {(data?.status === "Delivered" ||
                  data?.status === "Received") && (
                  <button
                    type="button"
                    onClick={confirmReceiptHandler}
                    disabled={confirmReceiptLoading}
                    className="w-full h-[55px] bg-green-600 text-white font-[800] rounded-2xl hover:bg-green-700 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {confirmReceiptLoading ? "Confirming…" : "Confirm receipt"}
                  </button>
                )}

                {/* Refund: shown when goods not arrived, direct refund no return */}
                {goodsNotArrived && (
                  <button
                    type="button"
                    onClick={requestRefundHandler}
                    disabled={refundRequestLoading}
                    className="w-full h-[55px] bg-white border-2 border-red-200 text-red-600 font-[800] rounded-2xl hover:bg-red-50 transition-all disabled:opacity-70"
                  >
                    {refundRequestLoading ? "Submitting…" : "Refund"}
                  </button>
                )}
                {data?.status === "Refund requested" && (
                  <div className="w-full h-[50px] rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-700 text-[14px] font-[700]">
                    Refund requested. Waiting for seller to process.
                  </div>
                )}

                {/* Return: shown only after delivery, must ship product back */}
                {goodsArrived && (
                  <button
                    type="button"
                    className="w-full h-[55px] bg-white border-2 border-amber-300 text-amber-700 font-[800] rounded-2xl hover:bg-amber-50 transition-all"
                    onClick={() => setOpenReturnModal(true)}
                  >
                    Return
                  </button>
                )}
                {/* Return flow: after request, submit tracking; then wait for seller to confirm & refund */}
                {(data?.status === "Return requested" ||
                  data?.status === "Return shipped") && (
                  <div className="p-5 rounded-3xl bg-amber-50/50 border border-amber-100/50 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 translate-x-4 -translate-y-4">
                      <BsFillBagFill size={100} className="text-amber-900" />
                    </div>

                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center font-[800]">
                          <span className="text-[18px]">🚚</span>
                        </div>
                        <div>
                          <p className="text-amber-900 text-[15px] font-[800]">
                            Return Instructions
                          </p>
                          <p className="text-amber-700/70 text-[12px]">
                            Ship the items back and share the tracking info.
                          </p>
                        </div>
                      </div>

                      {data?.returnReason && (
                        <div className="mb-4 p-3 bg-white/40 rounded-xl border border-amber-100/30">
                          <p className="text-slate-600 text-[13px]">
                            <span className="text-slate-400 font-[600]">
                              Reason:{" "}
                            </span>
                            {data.returnReason}
                          </p>
                        </div>
                      )}

                      {data?.returnTrackingNumber ? (
                        <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                          <p className="text-emerald-800 text-[13px] font-[700] mb-1">
                            Tracking Submitted
                          </p>
                          <p className="text-slate-900 font-[800] text-[15px] tracking-tight">
                            {data.returnTrackingNumber}
                          </p>
                          {data?.status === "Return shipped" && (
                            <div className="mt-3 flex items-center gap-2 text-emerald-600/80 text-[12px] font-[600]">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Waiting for seller to confirm receipt.
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <label className="block text-[11px] font-[800] text-amber-800 uppercase tracking-widest pl-1">
                            Enter Tracking Number
                          </label>
                          <div className="flex items-center gap-2">
                            <div className="flex-1">
                              <input
                                type="text"
                                value={returnTrackingInput}
                                onChange={(e) =>
                                  setReturnTrackingInput(e.target.value)
                                }
                                placeholder="e.g. USPS 9400..."
                                className="w-full h-[52px] px-4 rounded-2xl bg-white border border-amber-200 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-400 outline-none text-slate-800 text-[13px] font-[600] transition-all placeholder:text-slate-300"
                              />
                            </div>
                            <button
                              type="button"
                              disabled={returnTrackingLoading}
                              onClick={submitReturnTrackingHandler}
                              className="flex-shrink-0 px-5 h-[52px] rounded-2xl bg-amber-600 text-white font-[800] text-[13px] hover:bg-amber-700 hover:shadow-lg hover:shadow-amber-200 transition-all active:scale-95 disabled:opacity-70 disabled:active:scale-100"
                            >
                              {returnTrackingLoading ? "..." : "Submit"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {data?.status === "Return received" && (
                  <div className="w-full h-[50px] rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 text-[14px] font-[700]">
                    Return received. Seller will process refund shortly.
                  </div>
                )}
                {data?.status === "Refund Success" && (
                  <div className="w-full h-[50px] rounded-2xl bg-green-50 border border-green-100 flex items-center justify-center text-green-700 text-[14px] font-[700]">
                    Refund completed
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Return modal: after delivery, request return and submit tracking */}
      {openReturnModal && (
        <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-slate-50">
              <h2 className="text-[20px] font-[800] text-slate-900">Return</h2>
              <button
                type="button"
                onClick={() => {
                  setOpenReturnModal(false);
                  setReturnReason("");
                }}
                className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors"
              >
                <RxCross1 size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-slate-500 text-[13px]">
                Goods have arrived. Ship the product back, then submit the
                return tracking number. Seller will confirm and process refund.
              </p>
              <label className="block text-[13px] font-[700] text-slate-600">
                Return reason (optional)
              </label>
              <textarea
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="e.g. Wrong size, changed mind, defective item..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-[14px] outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpenReturnModal(false);
                    setReturnReason("");
                  }}
                  className="flex-1 h-[48px] rounded-xl border-2 border-slate-200 text-slate-700 font-[700] hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={submitReturnRequestHandler}
                  className="flex-1 h-[48px] rounded-xl bg-amber-600 text-white font-[700] hover:bg-amber-700"
                >
                  Submit return request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {open && (
        <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-50">
              <h2 className="text-[20px] font-[800] text-slate-900">
                Write a Review
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors"
              >
                <RxCross1 size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl mb-8">
                <img
                  src={getBackendProductImageUrl(
                    backend_url,
                    selectedItem?.images?.[0],
                  )}
                  onError={(e) => {
                    e.target.src = "/default-product.svg";
                  }}
                  alt=""
                  className="w-16 h-16 rounded-xl object-cover border border-slate-100 flex-shrink-0"
                />
                <div>
                  <p className="text-slate-900 font-[700] line-clamp-1">
                    {selectedItem?.name}
                  </p>
                  <p className="text-slate-500 text-[14px]">
                    Order ID: #{id.slice(0, 8)}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="text-center">
                  <label className="block mb-3 text-[12px] font-[800] text-slate-400 uppercase tracking-widest">
                    Rate your experience
                  </label>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        onClick={() => setRating(i)}
                        className="cursor-pointer transition-transform active:scale-95"
                      >
                        {rating >= i ? (
                          <AiFillStar
                            size={36}
                            className="text-amber-400 drop-shadow-sm"
                          />
                        ) : (
                          <AiOutlineStar size={36} className="text-slate-200" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block mb-2 text-[12px] font-[800] text-slate-400 uppercase tracking-widest px-1">
                    Detailed Feedback
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us what you liked or disliked about the product..."
                    className="w-full h-[120px] p-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-700 font-Poppins text-[14px] resize-none"
                  ></textarea>
                </div>

                <button
                  className="w-full h-[55px] bg-slate-900 text-white font-[800] rounded-2xl hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={rating > 1 ? combinedHandler : null}
                  disabled={rating < 1}
                >
                  Submit Review
                </button>
                <p className="text-center text-[12px] text-slate-400">
                  Your review will be public and helps other shoppers.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserOrderDetails;
