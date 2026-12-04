import React from "react";
import { AiOutlineLogin, AiOutlineMessage } from "react-icons/ai";
import { RiLockPasswordLine } from "react-icons/ri";
import { HiOutlineReceiptRefund, HiOutlineShoppingBag } from "react-icons/hi";
import { RxPerson } from "react-icons/rx";
import { Link, useNavigate } from "react-router-dom";
import {
  MdOutlineAdminPanelSettings,
  MdOutlineTrackChanges,
} from "react-icons/md";
import { TbAddressBook } from "react-icons/tb";
import axios from "axios";
import { server, backend_url } from "../../server";
import { getBackendImageUrl } from "../../utils/imageUtils";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { useLanguage } from "../../context/LanguageContext";

const ProfileSidebar = ({ active, setActive }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.user);
  const { orders } = useSelector((state) => state.order);
  const unpaidCodCount =
    orders &&
    orders.filter(
      (o) =>
        o.paymentInfo?.type === "Cash On Delivery" &&
        o.status === "Delivered" &&
        o.paymentInfo?.status !== "Succeeded"
    ).length;

  const logoutHandler = () => {
    axios
      .get(`${server}/user/logout`, { withCredentials: true })
      .then((res) => {
        toast.success(res.data.message);
        window.location.reload(true);
        navigate("/login");
      })
      .catch((error) => {
        console.log(error.response.data.message);
      });
  };

  const menuItems = [
    { id: 1, label: "Profile", icon: RxPerson },
    { id: 2, label: "Orders", icon: HiOutlineShoppingBag },
    { id: 3, label: "Refunds", icon: HiOutlineReceiptRefund },
    {
      id: 4,
      label: "Inbox",
      icon: AiOutlineMessage,
      onClick: () => navigate("/inbox"),
    },
    { id: 5, label: "Track Order", icon: MdOutlineTrackChanges },
    { id: 6, label: "Change Password", icon: RiLockPasswordLine },
    { id: 7, label: "Address", icon: TbAddressBook },
  ];

  return (
    <div className="flex flex-col h-full font-Poppins">
      {/* User Header Section in Sidebar */}
      <div className="p-8 pb-4 text-center border-b border-slate-100 hidden 800px:block">
        <div className="relative inline-block mb-3">
          <div className="absolute inset-0 bg-indigo-500 rounded-full blur-md opacity-20 animate-pulse"></div>
          <img
            src={getBackendImageUrl(backend_url, user?.avatar)}
            onError={(e) => (e.target.src = "/default-avatar.svg")}
            className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-lg relative z-10"
            alt="profile img"
          />
        </div>
        <h3 className="text-slate-800 font-[800] text-[16px] truncate">
          {user?.name}
        </h3>
        <p className="text-slate-400 text-[12px] font-[500] truncate">
          {user?.email}
        </p>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 p-3 800px:p-6 space-y-1">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className={`flex items-center cursor-pointer w-full p-3.5 rounded-2xl transition-all duration-200 group ${
              active === item.id
                ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
            onClick={() => {
              setActive(item.id);
              if (item.onClick) item.onClick();
            }}
          >
            <div className="flex items-center justify-center min-w-[32px]">
              <item.icon
                size={22}
                className={`transition-colors ${
                  active === item.id ? "text-white" : "text-slate-400 group-hover:text-slate-600"
                }`}
              />
            </div>
            <span className={`pl-3 text-[14px] font-[700] 800px:block hidden`}>
              {t(item.labelKey || item.label)}
            </span>
            <div className="ml-auto flex items-center gap-1.5">
              {item.id === 2 && unpaidCodCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-amber-400 text-amber-900 text-[11px] font-[800] flex items-center justify-center">
                  {unpaidCodCount}
                </span>
              )}
              {active === item.id && (
                <div className="hidden 800px:block w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></div>
              )}
            </div>
          </div>
        ))}

        {user && user?.role === "Admin" && (
          <Link to="/admin/dashboard" className="block w-full">
            <div
              className={`flex items-center cursor-pointer w-full p-3.5 rounded-2xl transition-all duration-200 group ${
                active === 8
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }`}
              onClick={() => setActive(8)}
            >
              <div className="flex items-center justify-center min-w-[32px]">
                <MdOutlineAdminPanelSettings
                  size={22}
                  className={`transition-colors ${
                    active === 8 ? "text-white" : "text-slate-400 group-hover:text-slate-600"
                  }`}
                />
              </div>
              <span className="pl-3 text-[14px] font-[700] 800px:block hidden">
                Admin Dashboard
              </span>
            </div>
          </Link>
        )}
      </div>

      {/* Logout at bottom */}
      <div className="p-3 800px:p-6 border-t border-slate-100">
        <div
          className="flex items-center cursor-pointer w-full p-3.5 rounded-2xl text-red-500 hover:bg-red-50 transition-all duration-200 group"
          onClick={logoutHandler}
        >
          <div className="flex items-center justify-center min-w-[32px]">
            <AiOutlineLogin size={22} className="group-hover:-translate-x-0.5 transition-transform" />
          </div>
          <span className="pl-3 text-[14px] font-[700] 800px:block hidden">
            {t("profile.logout")}
          </span>
        </div>
      </div>
    </div>

  );
};

export default ProfileSidebar;
