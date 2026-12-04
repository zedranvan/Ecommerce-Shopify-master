import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { server } from "../../server";
import { getAllOrdersOfUser } from "../../redux/actions/order";

const TrackOrder = () => {
    const { orders } = useSelector((state) => state.order);
    const { user } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [confirmReceiptLoading, setConfirmReceiptLoading] = useState(false);

    const { id } = useParams();

    useEffect(() => {
        dispatch(getAllOrdersOfUser(user._id));
    }, [dispatch]);

    const data = orders && orders.find((item) => item._id === id);

    const confirmReceiptHandler = async () => {
        setConfirmReceiptLoading(true);
        try {
            const res = await axios.put(
                `${server}/order/confirm-receipt/${id}`,
                {},
                { withCredentials: true }
            );
            toast.success(res.data.message || "Receipt confirmed.");
            dispatch(getAllOrdersOfUser(user._id));
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to confirm receipt.");
        } finally {
            setConfirmReceiptLoading(false);
        }
    };

    return (
        <div className="w-full h-[80vh] flex justify-center items-center">
            {" "}
            <>
                {data && data?.status === "Processing" ? (
                    <h1 className="text-[20px]">Your Order is processing in shop.</h1>
                ) : data?.status === "Transferred to delivery partner" ? (
                    <h1 className="text-[20px]">
                        Your Order is on the way for delivery partner.
                    </h1>
                ) : data?.status === "Shipping" ? (
                    <h1 className="text-[20px]">
                        Your Order is on the way with our delivery partner.
                    </h1>
                ) : data?.status === "On the way" ? (
                    <h1 className="text-[20px]">
                        Our Delivery man is going to deliver your order.
                    </h1>
                ) : (data?.status === "Delivered" || data?.status === "Received") ? (
                    <div className="text-center space-y-4 max-w-md mx-auto">
                      <h1 className="text-[20px]">
                        {data?.status === "Received" ? "Order arrived. Verify and confirm receipt." : "Your order is delivered!"}
                      </h1>
                      {data?.trackingNumber && (
                        <div className="p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-100 text-left">
                          <p className="text-[12px] font-[700] text-indigo-600 uppercase tracking-wider mb-1">
                            Logistics / Tracking number
                          </p>
                          <p className="text-slate-900 font-[700] text-[15px] break-all">
                            {data.trackingNumber}
                          </p>
                          <p className="text-slate-500 text-[12px] mt-2">
                            Verify this number on your package, then confirm receipt below.
                          </p>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={confirmReceiptHandler}
                        disabled={confirmReceiptLoading}
                        className="w-full py-3 bg-green-600 text-white text-[14px] font-[700] rounded-xl hover:bg-green-700 disabled:opacity-70"
                      >
                        {confirmReceiptLoading ? "Confirming…" : "Confirm receipt"}
                      </button>
                      {data?.paymentInfo?.type === "Cash On Delivery" &&
                        data?.paymentInfo?.status !== "Succeeded" && (
                        <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 text-left">
                          <p className="text-[14px] font-[700] text-amber-900 mb-1">
                            Please complete your payment
                          </p>
                          <p className="text-[13px] text-amber-800 mb-3">
                            Pay the agreed amount (${data?.totalPrice}) or pay online now.
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate(`/payment?payOrder=${data._id}`)}
                            className="w-full py-2.5 bg-slate-900 text-white text-[14px] font-[700] rounded-xl hover:bg-indigo-600"
                          >
                            Pay now online
                          </button>
                        </div>
                      )}
                    </div>
                ) : data?.status === "Completed" ? (
                    <div className="text-center space-y-4 max-w-md mx-auto">
                      <h1 className="text-[20px]">Order completed. Thank you!</h1>
                      {data?.trackingNumber && (
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left">
                          <p className="text-[12px] font-[700] text-slate-500 uppercase tracking-wider mb-1">
                            Logistics / Tracking number
                          </p>
                          <p className="text-slate-900 font-[700] text-[15px] break-all">
                            {data.trackingNumber}
                          </p>
                        </div>
                      )}
                    </div>
                ) : data?.status === "Processing refund" ? (
                    <h1 className="text-[20px]">Your refund is processing!</h1>
                ) : data?.status === "Refund Success" ? (
                    <h1 className="text-[20px]">Your Refund is success!</h1>
                ) : null}
            </>

        </div>
    )
}

export default TrackOrder