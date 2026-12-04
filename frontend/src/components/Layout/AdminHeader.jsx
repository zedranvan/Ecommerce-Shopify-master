import React from "react";
import { MdOutlineLocalOffer } from "react-icons/md";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { CiMoneyBill } from "react-icons/ci";
import { GrWorkshop } from "react-icons/gr";
import { backend_url } from "../../server";
import { getBackendImageUrl } from "../../utils/imageUtils";
import Logo from "./Logo";
import LanguageSelector from "./LanguageSelector";
import { useLanguage } from "../../context/LanguageContext";

const AdminHeader = () => {
  const { user } = useSelector((state) => state.user);
  const { t } = useLanguage();

  return (
    <div className="w-full h-[80px] bg-white border-b border-slate-100 shadow-sm sticky top-0 left-0 z-30 flex items-center justify-between px-6 800px:px-10 font-Poppins">
      <div className="flex items-center gap-4">
        <Link to="/admin/dashboard">
          <Logo />
        </Link>
        <span className="hidden 800px:block bg-indigo-50 text-indigo-700 text-[11px] font-[800] px-3 py-1 rounded-full uppercase tracking-wider border border-indigo-100">
          {t("admin.dashboard")}
        </span>
        <div className="hidden 800px:block">
          <LanguageSelector />
        </div>
      </div>

      <div className="flex items-center gap-2 800px:gap-4">
        <div className="flex items-center">
          <Link
            title={t("admin.withdraw")}
            to="/admin-withdraw-request"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <CiMoneyBill
              size={28}
              className="text-slate-500 group-hover:text-indigo-600 transition-colors"
            />
          </Link>
          <Link
            title={t("admin.events")}
            to="/admin-events"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <MdOutlineLocalOffer
              size={28}
              className="text-slate-500 group-hover:text-indigo-600 transition-colors"
            />
          </Link>
          <Link
            title={t("admin.sellers")}
            to="/admin-sellers"
            className="800px:block hidden p-2 rounded-xl hover:bg-slate-50 transition-colors group"
          >
            <GrWorkshop
              size={24}
              className="text-slate-500 group-hover:text-indigo-600 transition-colors"
            />
          </Link>

          <div className="w-[1px] h-6 bg-slate-200 mx-4 hidden 800px:block"></div>

          <div className="flex items-center gap-3 pl-2 group">
            <div className="hidden 800px:block text-right">
              <p className="text-[14px] font-[700] text-slate-900 leading-none">
                {user?.name}
              </p>
              <p className="text-[11px] font-[600] text-slate-400 mt-1 uppercase tracking-tighter">
                {t("dashboard.settings")}
              </p>
            </div>
            <div className="p-0.5 rounded-full border-2 border-indigo-100 group-hover:border-indigo-600 transition-all">
              <img
                src={getBackendImageUrl(backend_url, user?.avatar)}
                onError={(e) => {
                  e.target.src = "/default-avatar.svg";
                }}
                alt="admin-avatar"
                className="w-[42px] h-[42px] rounded-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHeader;
