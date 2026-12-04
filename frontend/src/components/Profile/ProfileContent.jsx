import React, { useEffect, useState } from "react";
import { backend_url, server } from "../../server";
import { getBackendImageUrl } from "../../utils/imageUtils";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteUserAddress,
  loadUser,
  updatUserAddress,
  updateUserInformation,
} from "../../redux/actions/user";
import {
  AiOutlineArrowRight,
  AiOutlineCamera,
  AiOutlineDelete,
  AiOutlineCheckCircle,
  AiOutlineStar,
} from "react-icons/ai";
import { Link, useNavigate } from "react-router-dom";
import { DataGrid } from "@material-ui/data-grid";
import { RxCross1 } from "react-icons/rx";
import { MdTrackChanges } from "react-icons/md";
import { toast } from "react-toastify";
import axios from "axios";
import { Country, State } from "country-state-city";
import { getAllOrdersOfUser } from "../../redux/actions/order";

const ProfileContent = ({ active }) => {
  const { user, error, successMessage } = useSelector((state) => state.user);
  const { orders } = useSelector((state) => state.order);
  const [name, setName] = useState(user && user.name);
  const [email, setEmail] = useState(user && user.email);
  const [phoneNumber, setPhoneNumber] = useState(user && user.phoneNumber);
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const unpaidCodOrders =
    orders &&
    orders.filter(
      (o) =>
        o.paymentInfo?.type === "Cash On Delivery" &&
        o.status === "Delivered" &&
        o.paymentInfo?.status !== "Succeeded",
    );

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch({ type: "clearErrors" });
    }
    if (successMessage) {
      toast.success(successMessage);
      dispatch({ type: "clearMessages" });
    }
  }, [error, successMessage, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateUserInformation(name, email, phoneNumber, password));
  };

  const handleImage = async (e) => {
    const file = e.target.files[0];
    setAvatar(file);

    const formData = new FormData();
    formData.append("image", file);

    await axios
      .put(`${server}/user/update-avatar`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      })
      .then((response) => {
        dispatch(loadUser());
        toast.success("Avatar updated successfully!");
      })
      .catch((error) => {
        toast.error(error);
      });
  };

  return (
    <div className="w-full font-Poppins">
      {/* Admin warnings */}
      {user?.warnings && user.warnings.length > 0 && (
        <div className="mb-6 bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 shadow-sm">
          <h3 className="text-[18px] font-[800] text-amber-900 mb-2">
            Notice from platform
          </h3>
          <p className="text-amber-800 text-[13px] mb-3">
            You have received the following warning(s) for violating platform
            rules. Please comply to avoid account suspension.
          </p>
          <ul className="space-y-2">
            {user.warnings.map((w, i) => (
              <li
                key={i}
                className="p-3 bg-white rounded-xl border border-amber-100 text-slate-700 text-[14px]"
              >
                {w.message}
                {w.createdAt && (
                  <span className="block text-[12px] text-slate-400 mt-1">
                    {new Date(w.createdAt).toLocaleDateString()}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pending payment - always visible at top when there are unpaid COD orders */}
      {unpaidCodOrders && unpaidCodOrders.length > 0 && (
        <div className="mb-6 bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-200 text-amber-800 text-[18px] font-[800]">
              !
            </span>
            <div>
              <h3 className="text-[18px] font-[800] text-amber-900">
                Pending payment ({unpaidCodOrders.length} order
                {unpaidCodOrders.length > 1 ? "s" : ""})
              </h3>
              <p className="text-amber-800 text-[13px]">
                The seller has delivered. Please complete payment for the
                order(s) below.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {unpaidCodOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-amber-100"
              >
                <div>
                  <span className="text-slate-500 text-[12px] font-[700]">
                    Order #{(order._id || "").slice(-8)}
                  </span>
                  <p className="text-slate-900 font-[800] text-[16px]">
                    ${order.totalPrice}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/user/order/${order._id}`}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[13px] font-[700] hover:bg-slate-50"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => navigate(`/payment?payOrder=${order._id}`)}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-[13px] font-[700] hover:bg-indigo-600"
                  >
                    Pay now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile */}
      {active === 1 && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-10">
            <h2 className="text-[28px] font-[900] text-slate-900 tracking-tight">
              Personal Information
            </h2>
            <p className="text-slate-400 text-[15px]">
              Manage your account details and profile picture.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-10">
            {/* Avatar Section */}
            <div className="flex flex-col items-center">
              <div className="relative group">
                <div className="absolute inset-0 bg-indigo-500 rounded-full blur-[20px] opacity-20 group-hover:opacity-40 transition-opacity"></div>
                <img
                  src={getBackendImageUrl(backend_url, user?.avatar)}
                  onError={(e) => {
                    e.target.src = "/default-avatar.svg";
                  }}
                  className="w-[160px] h-[160px] rounded-full object-cover border-4 border-white shadow-xl relative z-10"
                  alt="profile img"
                />

                <div className="w-[44px] h-[44px] bg-slate-900 rounded-full flex items-center justify-center cursor-pointer absolute bottom-[5px] right-[5px] z-20 border-4 border-white transition-transform hover:scale-110">
                  <input
                    type="file"
                    id="image"
                    className="hidden"
                    accept=".jpg,.jpeg,.png,.gif,.webp"
                    onChange={handleImage}
                  />
                  <label htmlFor="image" className="cursor-pointer">
                    <AiOutlineCamera size={20} className="text-white" />
                  </label>
                </div>
              </div>
              <p className="mt-4 text-[12px] font-[700] text-slate-400 uppercase tracking-wider">
                Profile Photo
              </p>
            </div>

            {/* Form Section */}
            <div className="flex-1">
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6">
                  <div className="w-full">
                    <label className="block pb-2 text-[13px] font-[700] text-slate-500">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900 font-[500]"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="w-full">
                    <label className="block pb-2 text-[13px] font-[700] text-slate-500">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900 font-[500]"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="w-full">
                    <label className="block pb-2 text-[13px] font-[700] text-slate-500">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900 font-[500]"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>

                  <div className="w-full">
                    <label className="block pb-2 text-[13px] font-[700] text-slate-500">
                      Current Password
                    </label>
                    <input
                      type="password"
                      className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900 font-[500]"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full md:w-auto px-10 h-[45px] bg-indigo-600 text-white font-[800] rounded-xl hover:bg-slate-900 hover:shadow-xl hover:shadow-slate-200 active:scale-95 transition-all"
                >
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Odder  */}
      {active === 2 && (
        <div>
          <AllOrders />
        </div>
      )}

      {/* Refund order */}
      {active === 3 && (
        <div>
          <AllRefundOrders />
        </div>
      )}

      {/* Track order */}
      {active === 5 && (
        <div>
          <TrackOrder />
        </div>
      )}

      {/* Change Password */}
      {active === 6 && (
        <div>
          <ChangePassword />
        </div>
      )}

      {/* user Address */}
      {active === 7 && (
        <div>
          <Address />
        </div>
      )}
    </div>
  );
};

// All orders
const AllOrders = () => {
  const { user } = useSelector((state) => state.user);
  const { orders } = useSelector((state) => state.order);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [confirmLoadingId, setConfirmLoadingId] = useState(null);

  useEffect(() => {
    dispatch(getAllOrdersOfUser(user._id));
  }, [dispatch, user._id]);

  const confirmReceiptHandler = async (orderId) => {
    setConfirmLoadingId(orderId);
    try {
      const res = await axios.put(
        `${server}/order/confirm-receipt/${orderId}`,
        {},
        { withCredentials: true },
      );
      toast.success(res.data.message || "Receipt confirmed.");
      dispatch(getAllOrdersOfUser(user._id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to confirm receipt.");
    } finally {
      setConfirmLoadingId(null);
    }
  };

  const unpaidCodOrders =
    orders &&
    orders.filter(
      (o) =>
        o.paymentInfo?.type === "Cash On Delivery" &&
        o.status === "Delivered" &&
        o.paymentInfo?.status !== "Succeeded",
    );

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 100,
      flex: 0.5,
      disableColumnMenu: true,
      renderCell: (params) => (
        <span className="font-mono text-[11px] font-[500] text-slate-400">
          #{(params.row.id || "").slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 130,
      flex: 0.7,
      disableColumnMenu: true,
      renderCell: (params) => {
        const status = params.row.status;
        const getStatusStyle = (s) => {
          switch (s) {
            case "Completed":
              return "bg-emerald-100 text-emerald-700 border-emerald-200";
            case "Delivered":
            case "Received":
              return "bg-green-100 text-green-700 border-green-200";
            case "Processing":
              return "bg-blue-100 text-blue-700 border-blue-200";
            case "Transferred to delivery partner":
              return "bg-orange-100 text-orange-700 border-orange-200";
            case "Shipping":
              return "bg-indigo-100 text-indigo-700 border-indigo-200";
            default:
              return "bg-slate-100 text-slate-700 border-slate-200";
          }
        };
        return (
          <div className="flex items-center h-full">
            <span
              className={`px-3 py-1 rounded-full text-[12px] font-[700] border ${getStatusStyle(status)}`}
            >
              {status}
            </span>
          </div>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: "Items Qty",
      type: "number",
      minWidth: 100,
      flex: 0.4,
      disableColumnMenu: true,
    },
    {
      field: "total",
      headerName: "Total Amount",
      type: "number",
      minWidth: 130,
      flex: 0.6,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <span className="font-[800] text-slate-900">${params.row.total}</span>
        </div>
      ),
    },
    {
      field: " ",
      flex: 1,
      minWidth: 220,
      headerName: "Action",
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const status = params.row.status;
        const cart = params.row.cart || [];
        const hasUnreviewed = cart.some((item) => !item.isReviewed);
        const showConfirmReceipt =
          status === "Delivered" || status === "Received";
        const showReview =
          (status === "Delivered" ||
            status === "Received" ||
            status === "Completed") &&
          hasUnreviewed;
        const isLoading = confirmLoadingId === params.row.id;

        return (
          <div className="flex items-center gap-3 h-full">
            {showConfirmReceipt && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => confirmReceiptHandler(params.row.id)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-[12px] font-[700] hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-100 transition-all disabled:opacity-70 whitespace-nowrap group"
              >
                <AiOutlineCheckCircle
                  size={16}
                  className="group-hover:scale-110 transition-transform"
                />
                <span>{isLoading ? "Processing..." : "Confirm Receipt"}</span>
              </button>
            )}
            {showReview && (
              <Link to={`/user/order/${params.row.id}`}>
                <span className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-[12px] font-[700] hover:bg-indigo-600 hover:text-white hover:shadow-lg hover:shadow-indigo-100 transition-all whitespace-nowrap group">
                  <AiOutlineStar
                    size={16}
                    className="group-hover:rotate-12 transition-transform"
                  />
                  <span>Review</span>
                </span>
              </Link>
            )}
            <Link to={`/user/order/${params.row.id}`}>
              <div
                className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 hover:shadow-md transition-all cursor-pointer group"
                title="View order details"
              >
                <AiOutlineArrowRight
                  size={18}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </div>
            </Link>
          </div>
        );
      },
    },
  ];

  const row = [];
  orders &&
    orders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item.cart.length,
        total: item.totalPrice,
        status: item.status,
        cart: item.cart || [],
      });
    });

  return (
    <div className="space-y-8">
      {/* Pending payment notification (COD orders delivered but not yet paid) */}
      {unpaidCodOrders && unpaidCodOrders.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-200 text-amber-800 text-[20px] font-[900] shadow-inner">
              !
            </div>
            <div>
              <h3 className="text-[18px] font-[800] text-amber-900">
                Pending payment ({unpaidCodOrders.length} order
                {unpaidCodOrders.length > 1 ? "s" : ""})
              </h3>
              <p className="text-amber-800 text-[13px] font-[500] opacity-80">
                The seller has delivered. Please complete payment for the
                order(s) below.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {unpaidCodOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-amber-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 font-mono text-[10px]">
                      #{(order._id || "").slice(-6).toUpperCase()}
                   </div>
                   <div>
                    <span className="text-slate-400 text-[11px] font-[700] uppercase tracking-wider">
                      Amount Due
                    </span>
                    <p className="text-slate-900 font-[900] text-[18px]">
                      ${order.totalPrice}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/user/order/${order._id}`}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-[13px] font-[700] hover:bg-slate-50 transition-all active:scale-95"
                  >
                    Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => navigate(`/payment?payOrder=${order._id}`)}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-[13px] font-[700] hover:bg-indigo-600 shadow-lg shadow-slate-200 hover:shadow-indigo-100 transition-all active:scale-95"
                  >
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="p-6 border-b border-slate-50">
          <h3 className="text-[18px] font-[800] text-slate-900">
            Order History
          </h3>
          <p className="text-slate-400 text-[13px]">
            View and manage your orders. Click an order to track or request a
            refund.
          </p>
        </div>
        <div className="px-4">
          <DataGrid
            rows={row}
            columns={columns}
            pageSize={10}
            disableSelectionOnClick
            autoHeight
            disableColumnMenu
            hideFooterSelectedRowCount
            className="border-none !text-slate-600 font-Poppins"
          />
        </div>
      </div>
    </div>
  );
};


// Refund page
const AllRefundOrders = () => {
  const { user } = useSelector((state) => state.user);
  const { orders } = useSelector((state) => state.order);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getAllOrdersOfUser(user._id));
  }, [dispatch, user._id]);

  const eligibleOrders =
    orders && orders.filter((item) => item.status === "Processing refund");

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 100,
      flex: 0.5,
      disableColumnMenu: true,
      renderCell: (params) => (
        <span className="font-mono text-[11px] font-[500] text-slate-400">
          #{(params.row.id || "").slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 130,
      flex: 0.7,
      disableColumnMenu: true,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <span className="px-3 py-1 rounded-full text-[12px] font-[700] border bg-orange-100 text-orange-700 border-orange-200">
              {params.row.status}
            </span>
          </div>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: "Items Qty",
      type: "number",
      minWidth: 100,
      flex: 0.4,
      disableColumnMenu: true,
    },
    {
      field: "total",
      headerName: "Total",
      type: "number",
      minWidth: 130,
      flex: 0.6,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <span className="font-[800] text-slate-900">${params.row.total}</span>
        </div>
      ),
    },
    {
      field: "Action",
      flex: 1,
      minWidth: 150,
      headerName: "Action",
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/user/order/${params.row.id}`}>
              <div className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer group">
                <AiOutlineArrowRight
                  size={18}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </div>
            </Link>
          </div>
        );
      },
    },
  ];

  const row = [];
  eligibleOrders &&
    eligibleOrders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item.cart.length,
        total: item.totalPrice,
        status: item.status,
      });
    });

  return (
    <div className="overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-6 border-b border-slate-50">
        <h3 className="text-[18px] font-[800] text-slate-900">
          Refund Requests
        </h3>
        <p className="text-slate-400 text-[13px]">
          Track your pending and processed refund orders.
        </p>
      </div>
      <div className="px-4">
        <DataGrid
          rows={row}
          columns={columns}
          pageSize={10}
          autoHeight
          disableSelectionOnClick
          disableColumnMenu
          hideFooterSelectedRowCount
          className="border-none !text-slate-600 font-Poppins"
        />
      </div>
    </div>
  );
};

// Track order
const TrackOrder = () => {
  const { user } = useSelector((state) => state.user);
  const { orders } = useSelector((state) => state.order);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getAllOrdersOfUser(user._id));
  }, [dispatch, user._id]);

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 100,
      flex: 0.5,
      disableColumnMenu: true,
      renderCell: (params) => (
        <span className="font-mono text-[11px] font-[500] text-slate-400">
          #{(params.row.id || "").slice(-8).toUpperCase()}
        </span>
      ),
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 150,
      flex: 0.7,
      disableColumnMenu: true,
      renderCell: (params) => {
        const status = params.row.status;
        const getStatusStyle = (s) => {
          switch (s) {
            case "Completed":
              return "bg-emerald-100 text-emerald-700 border-emerald-200";
            case "Delivered":
              return "bg-green-100 text-green-700 border-green-200";
            case "Processing":
              return "bg-blue-100 text-blue-700 border-blue-200";
            case "Transferred to delivery partner":
              return "bg-orange-100 text-orange-700 border-orange-200";
            case "Shipping":
              return "bg-indigo-100 text-indigo-700 border-indigo-200";
            default:
              return "bg-slate-100 text-slate-700 border-slate-200";
          }
        };
        return (
          <div className="flex items-center h-full">
            <span
              className={`px-3 py-1 rounded-full text-[12px] font-[700] border ${getStatusStyle(status)}`}
            >
              {status}
            </span>
          </div>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: "Items Qty",
      type: "number",
      minWidth: 100,
      flex: 0.4,
      disableColumnMenu: true,
    },
    {
      field: "total",
      headerName: "Total",
      type: "number",
      minWidth: 130,
      flex: 0.6,
      disableColumnMenu: true,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <span className="font-[800] text-slate-900">${params.row.total}</span>
        </div>
      ),
    },
    {
      field: " ",
      flex: 1,
      minWidth: 150,
      headerName: "Track",
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/user/track/order/${params.row.id}`}>
              <div className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer group">
                <MdTrackChanges
                  size={18}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </div>
            </Link>
          </div>
        );
      },
    },
  ];

  const row = [];
  orders &&
    orders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item.cart.length,
        total: item.totalPrice,
        status: item.status,
      });
    });

  return (
    <div className="overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-6 border-b border-slate-50">
        <h3 className="text-[18px] font-[800] text-slate-900">Track Orders</h3>
        <p className="text-slate-400 text-[13px]">
          Real-time status updates for your active shipments.
        </p>
      </div>
      <div className="px-4">
        <DataGrid
          rows={row}
          columns={columns}
          pageSize={10}
          disableSelectionOnClick
          autoHeight
          disableColumnMenu
          hideFooterSelectedRowCount
          className="border-none !text-slate-600 font-Poppins"
        />
      </div>
    </div>
  );
};

// Change Password
const ChangePassword = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const passwordChangeHandler = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match!");
    }

    await axios
      .put(
        `${server}/user/update-user-password`,
        { oldPassword, newPassword, confirmPassword },
        { withCredentials: true },
      )
      .then((res) => {
        toast.success("Password updated successfully!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      })
      .catch((error) => {
        toast.error(error.response.data.message);
      });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm max-w-[600px] mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-[24px] font-[900] text-slate-900">Security</h2>
        <p className="text-slate-400 text-[14px]">
          Ensure your account stays protected with a strong password.
        </p>
      </div>

      <form onSubmit={passwordChangeHandler} className="space-y-6">
        <div>
          <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
            Current Password
          </label>
          <input
            type="password"
            className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900"
            required
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />
        </div>

        <div>
          <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
            New Password
          </label>
          <input
            type="password"
            className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <div>
          <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
            Confirm New Password
          </label>
          <input
            type="password"
            className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="w-full h-[45px] bg-slate-900 text-white font-[800] rounded-xl hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-100 active:scale-95 transition-all"
          >
            Update Security Credentials
          </button>
        </div>
      </form>
    </div>
  );
};

// Address section
const Address = () => {
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [addressType, setAddressType] = useState("");
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const addressTypeData = [
    { name: "Home" },
    { name: "Office" },
    { name: "Default" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (addressType === "" || country === "" || city === "") {
      toast.error("Please fill all the fields!");
    } else {
      dispatch(
        updatUserAddress(
          country,
          city,
          address1,
          address2,
          zipCode,
          addressType,
        ),
      );
      setOpen(false);
      setCountry("");
      setCity("");
      setAddress1("");
      setAddress2("");
      setZipCode("");
      setAddressType("");
    }
  };

  const handleDelete = (item) => {
    dispatch(deleteUserAddress(item._id));
  };

  return (
    <div className="w-full font-Poppins px-2">
      {open && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-[500px] bg-white rounded-3xl shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-50">
              <h2 className="text-[20px] font-[800] text-slate-900">
                Add New Address
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors"
              >
                <RxCross1 size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-4 max-h-[70vh] overflow-y-auto"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase">
                    Country
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full h-[45px] px-3 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  >
                    <option value="">Select Country</option>
                    {Country.getAllCountries().map((item) => (
                      <option key={item.isoCode} value={item.isoCode}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase">
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-[45px] px-3 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  >
                    <option value="">Select City</option>
                    {State.getStatesOfCountry(country).map((item) => (
                      <option key={item.isoCode} value={item.isoCode}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase">
                  Address Line 1
                </label>
                <input
                  type="text"
                  className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  required
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                />
              </div>

              <div>
                <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase">
                  Address Line 2
                </label>
                <input
                  type="text"
                  className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase">
                    Zip Code
                  </label>
                  <input
                    type="number"
                    className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase">
                    Address Type
                  </label>
                  <select
                    value={addressType}
                    onChange={(e) => setAddressType(e.target.value)}
                    className="w-full h-[45px] px-3 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  >
                    <option value="">Select Type</option>
                    {addressTypeData.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-[50px] bg-slate-900 text-white font-[800] rounded-xl hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-100 transition-all mt-4"
              >
                Save New Address
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[24px] font-[900] text-slate-900">
            Saved Addresses
          </h1>
          <p className="text-slate-400 text-[14px]">
            Manage your shipping and billing locations.
          </p>
        </div>
        <button
          className="flex items-center gap-2 px-6 h-[45px] bg-indigo-600 text-white rounded-xl font-[700] hover:bg-slate-900 hover:shadow-xl transition-all"
          onClick={() => setOpen(true)}
        >
          Add New
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {user &&
          user.addresses.map((item, index) => (
            <div
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative"
              key={index}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[11px] font-[800] uppercase rounded-full border border-indigo-100">
                  {item.addressType}
                </div>
                <button
                  className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  onClick={() => handleDelete(item)}
                >
                  <AiOutlineDelete size={20} />
                </button>
              </div>
              <div className="space-y-1">
                <h5 className="font-[600] text-slate-900">{item.address1}</h5>
                {item.address2 && (
                  <p className="text-slate-500 text-[14px]">{item.address2}</p>
                )}
                <p className="text-slate-500 text-[14px]">
                  {item.city}, {item.country}
                </p>
                <p className="text-slate-500 text-[14px]">
                  Zip: {item.zipCode}
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-50 flex items-center text-slate-400">
                <span className="text-[13px] font-[500]">
                  {user.phoneNumber}
                </span>
              </div>
            </div>
          ))}
      </div>

      {user && user.addresses.length === 0 && (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
          <p className="text-slate-400 font-[500]">
            You haven't saved any addresses yet.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProfileContent;
