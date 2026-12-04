import React from "react";
import { AiOutlineFolderAdd, AiOutlineGift } from "react-icons/ai";
import { FiPackage, FiShoppingBag } from "react-icons/fi";
import { MdOutlineLocalOffer } from "react-icons/md";
import { RxDashboard } from "react-icons/rx";
import { VscNewFile } from "react-icons/vsc";
import { CiMoneyBill, CiSettings } from "react-icons/ci";
import { Link, useNavigate } from "react-router-dom";
import { BiMessageSquareDetail } from "react-icons/bi";
import { HiOutlineReceiptRefund } from "react-icons/hi";
import {
  AiOutlineStar,
  AiOutlineBarChart,
  AiOutlineLogout,
} from "react-icons/ai";
import axios from "axios";
import { server } from "../../../server";
import { toast } from "react-toastify";
import { useLanguage } from "../../../context/LanguageContext";

const DashboardSideBar = ({ active }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const logoutHandler = async () => {
    try {
      const res = await axios.get(`${server}/shop/logout`, {
        withCredentials: true,
      });
      toast.success(res.data.message);
      window.location.reload(true);
      navigate("/shop-login");
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  const menuItems = [
    { id: 1, label: t("dashboard.overview"), icon: RxDashboard, link: "/dashboard" },
    {
      id: 2,
      label: t("dashboard.orders"),
      icon: FiShoppingBag,
      link: "/dashboard-orders",
    },
    {
      id: 3,
      label: t("dashboard.products"),
      icon: FiPackage,
      link: "/dashboard-products",
    },
    {
      id: 4,
      label: t("dashboard.createProduct"),
      icon: AiOutlineFolderAdd,
      link: "/dashboard-create-product",
    },
    {
      id: 5,
      label: t("dashboard.events"),
      icon: MdOutlineLocalOffer,
      link: "/dashboard-events",
    },
    {
      id: 6,
      label: t("dashboard.createEvent"),
      icon: VscNewFile,
      link: "/dashboard-create-event",
    },
    {
      id: 7,
      label: t("dashboard.withdraw"),
      icon: CiMoneyBill,
      link: "/dashboard-withdraw-money",
    },
    {
      id: 8,
      label: t("dashboard.shopInbox"),
      icon: BiMessageSquareDetail,
      link: "/dashboard-messages",
    },
    {
      id: 9,
      label: t("dashboard.coupons"),
      icon: AiOutlineGift,
      link: "/dashboard-coupouns",
    },
    {
      id: 10,
      label: t("dashboard.refunds"),
      icon: HiOutlineReceiptRefund,
      link: "/dashboard-refunds",
    },
    {
      id: 12,
      label: t("dashboard.reviews"),
      icon: AiOutlineStar,
      link: "/dashboard-reviews",
    },
    {
      id: 13,
      label: t("dashboard.analytics"),
      icon: AiOutlineBarChart,
      link: "/dashboard-analytics",
    },
    { id: 11, label: t("dashboard.settings"), icon: CiSettings, link: "/settings" },
  ];

  return (
    <div className="w-full h-[90vh] bg-white border-r border-slate-100 overflow-y-auto scrollbar-none sticky top-0 left-0 z-10 py-6 px-4 font-Poppins">
      <div className="space-y-2">
        {menuItems.map((item) => (
          <div key={item.id} className="w-full">
            <Link
              to={item.link}
              className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group ${
                active === item.id
                  ? "bg-indigo-50 text-[#2d2fb4] shadow-sm shadow-indigo-100"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <item.icon
                size={22}
                className={`transition-colors ${
                  active === item.id
                    ? "text-[#2d2fb4]"
                    : "text-slate-400 group-hover:text-slate-600"
                }`}
              />
              <h5
                className={`hidden 800px:block pl-3 text-[14px] font-[700] transition-colors ${
                  active === item.id
                    ? "text-[#2d2fb4]"
                    : "text-slate-500 group-hover:text-slate-900"
                }`}
              >
                {item.label}
              </h5>

              {active === item.id && (
                <div className="ml-auto block w-1.5 h-1.5 rounded-full bg-[#2d2fb4] animate-pulse"></div>
              )}
            </Link>
          </div>
        ))}
      </div>

      {/* Premium badge or help card could go here */}
      <div className="mt-10 hidden 800px:block">
        <div className="bg-slate-900 rounded-2xl p-4 relative overflow-hidden group">
          <div className="absolute -top-4 -right-4 w-16 h-16 bg-indigo-500/20 rounded-full blur-2xl group-hover:bg-indigo-500/30 transition-all"></div>
          <p className="text-white text-[13px] font-[800] relative z-10">
            {t("dashboard.helpTitle")}
          </p>
          <p className="text-slate-400 text-[11px] mt-1 relative z-10">
            {t("dashboard.helpDesc")}
          </p>
          <button className="mt-3 text-[11px] text-[#2d2fb4] font-[800] bg-white px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors relative z-10">
            {t("dashboard.viewGuide")}
          </button>
        </div>
      </div>

      <div
        className="flex items-center cursor-pointer w-full p-3 rounded-xl text-red-500 hover:bg-red-50 transition-all duration-200 mt-6 pt-6 border-t border-slate-50 group"
        onClick={logoutHandler}
      >
        <AiOutlineLogout
          size={22}
          className="text-red-400 group-hover:text-red-600 transition-colors"
        />
        <h5 className="hidden 800px:block pl-3 text-[14px] font-[700]">
          {t("dashboard.logout")}
        </h5>
      </div>
    </div>
  );
};

export default DashboardSideBar;
