import React, { useEffect, useState } from "react";
import { BsFillBagFill } from "react-icons/bs";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { backend_url, server } from "../../server";
import { getBackendProductImageUrl } from "../../utils/imageUtils";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { useDispatch, useSelector } from "react-redux";
import { useLanguage } from "../../context/LanguageContext";

const OrderDetails = () => {
  const { t } = useLanguage();
  const { orders } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();

  const [status, setStatus] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [confirmReturnReceivedLoading, setConfirmReturnReceivedLoading] =
    useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    dispatch(getAllOrdersOfShop(seller._id));
  }, [dispatch, seller._id]);

  const data = orders && orders.find((item) => item._id === id);

  useEffect(() => {
    if (data) {
      setStatus(data.status);
      setTrackingNumber(data.trackingNumber || "");
    }
  }, [data]);

  const orderUpdateHandler = async (e) => {
    if (
      (status === "Delivered" || status === "Received") &&
      (!trackingNumber || !trackingNumber.trim())
    ) {
      toast.error(
        "Please enter the logistics / tracking number when marking as delivered/arrived.",
      );
      return;
    }
    const body = { status };
    if (status === "Delivered" || status === "Received")
      body.trackingNumber = trackingNumber.trim();
    await axios
      .put(`${server}/order/update-order-status/${id}`, body, {
        withCredentials: true,
      })
      .then((res) => {
        toast.success("Order status updated!");
        dispatch(getAllOrdersOfShop(seller._id));
        navigate("/dashboard-orders");
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Update failed");
      });
  };

  const confirmReturnReceivedHandler = async () => {
    setConfirmReturnReceivedLoading(true);
    try {
      await axios.put(
        `${server}/order/order-return-received/${id}`,
        {},
        { withCredentials: true },
      );
      toast.success("Return confirmed. You can now process the refund.");
      dispatch(getAllOrdersOfShop(seller._id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed.");
    } finally {
      setConfirmReturnReceivedLoading(false);
    }
  };

  const refundOrderUpdateHandler = async (e) => {
    try {
      await axios.put(
        `${server}/order/order-refund-success/${id}`,
        { status: "Refund Success" },
        { withCredentials: true },
      );
      toast.success("Refund completed!");
      dispatch(getAllOrdersOfShop(seller._id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed.");
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Delivered":
        return "bg-green-50 text-green-700 border-green-100";
      case "Refund Success":
        return "bg-green-50 text-green-700 border-green-100";
      case "Refund requested":
        return "bg-orange-50 text-orange-700 border-orange-100";
      case "Return requested":
      case "Return shipped":
      case "Return received":
      case "Processing refund":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "Processing":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "Shipping":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      default:
        return "bg-orange-50 text-orange-700 border-orange-100";
    }
  };

  const isDirectRefundRequested = data?.status === "Refund requested";
  const isReturnFlow = [
    "Return requested",
    "Return shipped",
    "Return received",
  ].includes(data?.status);
  const isLegacyRefundFlow = data?.status === "Processing refund";
  const isRefundDone = data?.status === "Refund Success";

  return (
    <div className="py-8 px-4 800px:px-10 min-h-screen font-Poppins">
      <div className="max-w-[1200px] mx-auto">
        {/* Header Section */}
        <div className="flex flex-col 800px:flex-row 800px:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
              <BsFillBagFill size={24} />
            </div>
            <div>
              <h1 className="text-[24px] font-[800] text-slate-900">
                Order Details
              </h1>
              <p className="text-slate-400 text-[13px]">
                Manage order fulfillment and status updates.
              </p>
            </div>
          </div>
          <Link to="/dashboard-orders">
            <button className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 font-[700] rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2">
              Back to List
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 1000px:grid-cols-3 gap-8">
          {/* Left Column: Order info and items */}
          <div className="1000px:col-span-2 space-y-8">
            {/* Order Meta Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-slate-400 text-[12px] uppercase font-[700] tracking-wider block mb-1">
                    Order Status
                  </span>
                  <span
                    className={`px-4 py-1.5 rounded-full text-[12px] font-[800] uppercase border ${getStatusStyle(data?.status)}`}
                  >
                    {data?.status ? (t("admin.table.statusMap." + data.status) || data.status) : ""}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 text-[12px] uppercase font-[700] tracking-wider block mb-1">
                    Order ID
                  </span>
                  <span className="text-slate-900 font-[700]">
                    #{data?._id}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 text-[12px] uppercase font-[700] tracking-wider block mb-1">
                    Placed On
                  </span>
                  <span className="text-slate-900 font-[700]">
                    {data?.createdAt?.slice(0, 10)}
                  </span>
                </div>
              </div>
            </div>

            {/* Items Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50">
                <h3 className="text-[18px] font-[800] text-slate-900">
                  Ordered Items
                </h3>
              </div>
              <div className="p-6 space-y-6">
                {data?.cart.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 flex-shrink-0">
                      <img
                        src={getBackendProductImageUrl(
                          backend_url,
                          item.images?.[0],
                        )}
                        onError={(e) => {
                          e.target.src = "/default-product.svg";
                        }}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h5 className="text-slate-900 font-[700] text-[16px] line-clamp-1">
                        {item.name}
                      </h5>
                      <p className="text-slate-400 text-[14px] mt-1">
                        Unit Price:{" "}
                        <span className="text-slate-700 font-[600]">
                          ${item.discountPrice}
                        </span>
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-slate-900 font-[800] text-[16px]">
                        x{item.qty}
                      </p>
                      <p className="text-indigo-600 font-[800] text-[16px] mt-1">
                        ${(item.discountPrice * item.qty).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-slate-50 p-6 flex items-center justify-between">
                <h5 className="text-slate-600 font-[700]">
                  Total Order Amount
                </h5>
                <h4 className="text-[22px] font-[900] text-slate-900">
                  ${data?.totalPrice}
                </h4>
              </div>
            </div>
          </div>

          {/* Right Column: Address and Actions */}
          <div className="space-y-8">
            {/* Customer & Shipping Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <h3 className="text-[18px] font-[800] text-slate-900 mb-6 border-b border-slate-50 pb-4">
                Order Details
              </h3>

              <div className="space-y-6">
                <div>
                  <span className="text-slate-400 text-[11px] uppercase font-[700] tracking-wider block mb-2">
                    Shipping Information
                  </span>
                  <div className="bg-slate-50 rounded-2xl p-4 text-[14px]">
                    <p className="text-slate-900 font-[700] mb-1">
                      {data?.user?.name}
                    </p>
                    <p className="text-slate-600">
                      {data?.shippingAddress.address1}{" "}
                      {data?.shippingAddress.address2}
                    </p>
                    <p className="text-slate-600">
                      {data?.shippingAddress.city},{" "}
                      {data?.shippingAddress.country}
                    </p>
                    <p className="text-slate-600 mt-2 font-[600]">
                      {data?.user?.phoneNumber}
                    </p>
                    <p className="text-slate-600">{data?.user?.email}</p>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 text-[11px] uppercase font-[700] tracking-wider block mb-2">
                    Payment Details
                  </span>
                  <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between">
                    <span className="text-slate-600 text-[14px]">
                      Payment Status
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

                {isDirectRefundRequested && (
                  <div>
                    <span className="text-slate-400 text-[11px] uppercase font-[700] tracking-wider block mb-2">
                      Refund
                    </span>
                    <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                      <p className="text-slate-700 text-[14px]">
                        Buyer requested direct refund (goods not yet arrived).
                        No return needed. Process refund to complete.
                      </p>
                    </div>
                  </div>
                )}

                {(isReturnFlow || isLegacyRefundFlow) && (
                  <div>
                    <span className="text-slate-400 text-[11px] uppercase font-[700] tracking-wider block mb-2">
                      Return
                    </span>
                    <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 space-y-2">
                      {data?.returnReason && (
                        <p className="text-slate-700 text-[14px]">
                          <span className="text-slate-500 font-[600]">
                            Reason:{" "}
                          </span>
                          {data.returnReason}
                        </p>
                      )}
                      {data?.returnTrackingNumber ? (
                        <p className="text-slate-700 text-[14px]">
                          <span className="text-slate-500 font-[600]">
                            Return tracking:{" "}
                          </span>
                          {data.returnTrackingNumber}
                        </p>
                      ) : (
                        <p className="text-amber-700 text-[13px] font-[600]">
                          Buyer has not submitted return tracking yet.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Status Update Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <h3 className="text-[18px] font-[800] text-slate-900 mb-6 border-b border-slate-50 pb-4">
                {isDirectRefundRequested
                  ? "Refund"
                  : isReturnFlow
                    ? "Return & Refund"
                    : "Update Fulfillment"}
              </h3>

              <div className="space-y-4">
                {/* Direct refund: goods not arrived, buyer requested refund — seller processes */}
                {isDirectRefundRequested && (
                  <div>
                    <p className="text-slate-600 text-[14px] mb-3">
                      Goods have not arrived. Buyer requested direct refund.
                      Process refund to complete.
                    </p>
                    <button
                      type="button"
                      onClick={refundOrderUpdateHandler}
                      className="w-full h-[55px] bg-green-600 text-white font-[800] rounded-2xl hover:bg-green-700 transition-all"
                    >
                      Process Refund
                    </button>
                  </div>
                )}

                {/* Return shipped → Confirm return received */}
                {data?.status === "Return shipped" && (
                  <div>
                    <p className="text-slate-600 text-[14px] mb-3">
                      After you receive the returned goods, confirm below. Then
                      you can process the refund.
                    </p>
                    <button
                      type="button"
                      onClick={confirmReturnReceivedHandler}
                      disabled={confirmReturnReceivedLoading}
                      className="w-full h-[55px] bg-amber-600 text-white font-[800] rounded-2xl hover:bg-amber-700 transition-all disabled:opacity-70"
                    >
                      {confirmReturnReceivedLoading
                        ? "Confirming…"
                        : "Confirm return received"}
                    </button>
                  </div>
                )}

                {/* Return received → Process refund only */}
                {data?.status === "Return received" && (
                  <div>
                    <p className="text-slate-600 text-[14px] mb-3">
                      Return received. Process refund to complete.
                    </p>
                    <button
                      type="button"
                      onClick={refundOrderUpdateHandler}
                      className="w-full h-[55px] bg-green-600 text-white font-[800] rounded-2xl hover:bg-green-700 transition-all"
                    >
                      Process Refund
                    </button>
                  </div>
                )}

                {/* Refund Success: done */}
                {isRefundDone && (
                  <div className="h-[50px] rounded-2xl bg-green-50 border border-green-100 flex items-center justify-center text-green-700 text-[14px] font-[700]">
                    Refund completed
                  </div>
                )}

                {/* Legacy: Processing refund — keep dropdown Refund Success */}
                {isLegacyRefundFlow && (
                  <>
                    <div>
                      <label className="block pb-2 text-[12px] font-[700] text-slate-400 uppercase tracking-wider">
                        Refund status
                      </label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-full h-[50px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-slate-900 cursor-pointer text-[14px] font-[600]"
                      >
                        <option value="Processing refund">
                          {t("admin.table.statusMap.Processing refund") || "Processing refund"}
                        </option>
                        <option value="Refund Success">{t("admin.table.statusMap.Refund Success") || "Refund Success"}</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={refundOrderUpdateHandler}
                      disabled={status === data?.status}
                      className="w-full h-[55px] bg-slate-900 text-white font-[800] rounded-2xl hover:bg-indigo-600 transition-all mt-4 disabled:opacity-70"
                    >
                      Update Status
                    </button>
                  </>
                )}

                {/* Normal fulfillment: not in return/refund flow */}
                {!isDirectRefundRequested &&
                  !isReturnFlow &&
                  !isLegacyRefundFlow &&
                  !isRefundDone && (
                    <div className="space-y-5">
                      <div>
                        <label className="block pb-2 text-[12px] font-[700] text-slate-400 uppercase tracking-wider">
                          Change Order Status
                        </label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value)}
                          className="w-full h-[50px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 cursor-pointer text-[14px] font-[600]"
                        >
                          {[
                            "Processing",
                            "Transferred to delivery partner",
                            "Shipping",
                            "Received",
                            "On the way",
                            "Delivered",
                            "Completed",
                          ]
                            .slice(
                              [
                                "Processing",
                                "Transferred to delivery partner",
                                "Shipping",
                                "Received",
                                "On the way",
                                "Delivered",
                                "Completed",
                              ].indexOf(data?.status),
                            )
                            .map((option, index) => (
                              <option value={option} key={index}>
                                {t(`admin.table.statusMap.${option}`) || option}
                              </option>
                            ))}
                        </select>
                      </div>

                      {(status === "Delivered" || status === "Received") && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                          <label className="block pb-2 text-[12px] font-[700] text-slate-400 uppercase tracking-wider">
                            Logistics / Tracking number{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={trackingNumber}
                            onChange={(e) => setTrackingNumber(e.target.value)}
                            placeholder="Enter the tracking ID for the buyer"
                            className="w-full h-[52px] px-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-slate-900 text-[14px] font-[600] transition-all"
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        className="w-full h-[55px] bg-slate-900 text-white font-[800] rounded-2xl hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-100 transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 mt-2"
                        onClick={orderUpdateHandler}
                        disabled={
                          status === data?.status &&
                          trackingNumber === (data?.trackingNumber || "")
                        }
                      >
                        Update Order Fulfillment
                      </button>
                    </div>
                  )}

                {/* Return requested: only show message, no action yet */}
                {data?.status === "Return requested" &&
                  !data?.returnTrackingNumber && (
                    <p className="text-amber-700 text-[13px] font-[600]">
                      Waiting for buyer to submit return tracking. After they
                      ship back and submit tracking, you can confirm receipt and
                      then process refund.
                    </p>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
