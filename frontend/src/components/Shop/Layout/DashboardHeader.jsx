import React from "react";
import { AiOutlineGift } from "react-icons/ai";
import { MdOutlineLocalOffer } from "react-icons/md";
import { FiPackage, FiShoppingBag } from "react-icons/fi";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { BiMessageSquareDetail } from "react-icons/bi";
import { AiOutlineLogout } from "react-icons/ai";
import axios from "axios";
import { toast } from "react-toastify";
import { server, backend_url } from "../../../server";
import { getBackendImageUrl } from "../../../utils/imageUtils";
import Logo from "../../Layout/Logo";
import LanguageSelector from "../../Layout/LanguageSelector";
import { useLanguage } from "../../../context/LanguageContext";

const DashboardHeader = () => {
  const { seller } = useSelector((state) => state.seller);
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

  return (
    <div className="w-full h-[80px] bg-white border-b border-slate-100 shadow-sm sticky top-0 left-0 z-30 flex items-center justify-between px-6 800px:px-10 font-Poppins">
      <div className="flex items-center gap-4">
        <Link to="/dashboard">
          <Logo />
        </Link>
        <span className="hidden 800px:block bg-indigo-50 text-[#2d2fb4] text-[11px] font-[800] px-3 py-1 rounded-full uppercase tracking-wider">
          {t("dashboard.title")}
        </span>
        <div className="hidden 800px:block">
          <LanguageSelector />
        </div>
      </div>

      <div className="flex items-center gap-2 800px:gap-4">
        <div className="flex items-center">
          <Link
            title={t("dashboard.coupons")}
            to="/dashboard-coupouns"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <AiOutlineGift
              size={26}
              className="text-slate-500 group-hover:text-[#2d2fb4] transition-colors"
            />
          </Link>
          <Link
            title={t("dashboard.events")}
            to="/dashboard-events"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <MdOutlineLocalOffer
              size={26}
              className="text-slate-500 group-hover:text-[#2d2fb4] transition-colors"
            />
          </Link>
          <Link
            title={t("dashboard.products")}
            to="/dashboard-products"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <FiShoppingBag
              size={26}
              className="text-slate-500 group-hover:text-[#2d2fb4] transition-colors"
            />
          </Link>
          <Link
            title={t("dashboard.orders")}
            to="/dashboard-orders"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <FiPackage
              size={26}
              className="text-slate-500 group-hover:text-[#2d2fb4] transition-colors"
            />
          </Link>
          <Link
            title={t("dashboard.shopInbox")}
            to="/dashboard-messages"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <BiMessageSquareDetail
              size={26}
              className="text-slate-500 group-hover:text-[#2d2fb4] transition-colors"
            />
          </Link>

          <div className="w-[1px] h-6 bg-slate-200 mx-4 hidden 800px:block"></div>

          <Link
            to={`/shop/${seller._id}`}
            className="flex items-center gap-3 pl-2 group"
          >
            <div className="hidden 800px:block text-right">
              <p className="text-[14px] font-[700] text-slate-900 leading-none group-hover:text-[#2d2fb4] transition-colors">
                {seller?.name}
              </p>
              <p className="text-[11px] font-[600] text-slate-400 mt-1">
                {t("dashboard.viewShop")}
              </p>
            </div>
            <div className="p-0.5 rounded-full border-2 border-indigo-100 group-hover:border-[#2d2fb4] transition-all">
              <img
                src={getBackendImageUrl(backend_url, seller?.avatar)}
                onError={(e) => {
                  e.target.src = "/default-avatar.svg";
                }}
                alt="shop-avatar"
                className="w-[42px] h-[42px] rounded-full object-cover"
              />
            </div>
          </Link>

          <div
            className="ml-4 p-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-all cursor-pointer group"
            title={t("dashboard.logout")}
            onClick={logoutHandler}
          >
            <AiOutlineLogout
              size={22}
              className="text-red-400 group-hover:text-red-600 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
