import React from "react";
import { FiShoppingBag } from "react-icons/fi";
import { GrWorkshop } from "react-icons/gr";
import { RxDashboard } from "react-icons/rx";
import { CiMoneyBill } from "react-icons/ci";
import { Link } from "react-router-dom";
import { HiOutlineUserGroup } from "react-icons/hi";
import { BsHandbag } from "react-icons/bs";
import { MdOutlineLocalOffer } from "react-icons/md";
import { AiOutlineSetting } from "react-icons/ai";
import { MdOutlineLockOpen } from "react-icons/md";
import { MdPersonAdd } from "react-icons/md";
import { useLanguage } from "../../../context/LanguageContext";

const AdminSideBar = ({ active }) => {
  const { t } = useLanguage();

  const menuItems = [
    { id: 1, label: t("admin.dashboard"), icon: RxDashboard, link: "/admin/dashboard" },
    { id: 2, label: t("admin.orders"), icon: FiShoppingBag, link: "/admin-orders" },
    { id: 3, label: t("admin.sellers"), icon: GrWorkshop, link: "/admin-sellers" },
    { id: 10, label: t("admin.menuAddSeller"), icon: MdPersonAdd, link: "/admin-add-seller" },
    {
      id: 4,
      label: t("admin.users"),
      icon: HiOutlineUserGroup,
      link: "/admin-users",
    },
    { id: 11, label: t("admin.menuAddUser"), icon: MdPersonAdd, link: "/admin-add-user" },
    { id: 5, label: t("admin.products"), icon: BsHandbag, link: "/admin-products" },
    { id: 12, label: t("admin.menuAppearance"), icon: AiOutlineSetting, link: "/admin-appearance" },
    {
      id: 6,
      label: t("admin.events"),
      icon: MdOutlineLocalOffer,
      link: "/admin-events",
    },
    {
      id: 7,
      label: t("admin.menuWithdraw"),
      icon: CiMoneyBill,
      link: "/admin-withdraw-request",
    },
    {
      id: 9,
      label: t("admin.unbanRequests"),
      icon: MdOutlineLockOpen,
      link: "/admin-unban-requests",
    },
    { id: 8, label: t("admin.settings"), icon: AiOutlineSetting, link: "/profile" },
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
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <item.icon
                size={22}
                className={`transition-colors ${
                  active === item.id
                    ? "text-white"
                    : "text-slate-400 group-hover:text-slate-600"
                }`}
              />
              <h5
                className={`hidden 800px:block pl-3 text-[14px] font-[700] transition-colors ${
                  active === item.id
                    ? "text-white"
                    : "text-slate-500 group-hover:text-slate-900"
                }`}
              >
                {item.label}
              </h5>

              {active === item.id && (
                <div className="ml-auto block w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></div>
              )}
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-10 hidden 800px:block">
        <div className="bg-indigo-600 rounded-2xl p-4 relative overflow-hidden group">
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>
          <p className="text-white text-[13px] font-[800] relative z-10">
            {t("admin.dashboard")}
          </p>
          <p className="text-indigo-100 text-[11px] mt-1 relative z-10">
             {t("admin.sidebarFooter")}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminSideBar;
