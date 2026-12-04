import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminHeader from "../Layout/AdminHeader";
import AdminSideBar from "./Layout/AdminSideBar";
import axios from "axios";
import { server } from "../../server";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext";

const UnbanRequests = () => {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminNote, setAdminNote] = useState({});
  const { t } = useLanguage();

  const fetchUsers = () => {
    axios.get(`${server}/user/admin-unban-requests-users`, { withCredentials: true }).then((res) => setUsers(res.data.users || [])).catch(() => setUsers([]));
  };
  const fetchSellers = () => {
    axios.get(`${server}/shop/admin-unban-requests-sellers`, { withCredentials: true }).then((res) => setSellers(res.data.sellers || [])).catch(() => setSellers([]));
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`${server}/user/admin-unban-requests-users`, { withCredentials: true }).then((r) => r.data.users).catch(() => []),
      axios.get(`${server}/shop/admin-unban-requests-sellers`, { withCredentials: true }).then((r) => r.data.sellers).catch(() => []),
    ]).then(([u, s]) => {
      setUsers(u || []);
      setSellers(s || []);
      setLoading(false);
    });
  }, []);

  const handleApproveUser = async (id) => {
    try {
      await axios.put(`${server}/user/admin-approve-unban-user/${id}`, { adminNote: adminNote[id] || "" }, { withCredentials: true });
      toast.success(t("admin.unban.approve"));
      setAdminNote((p) => ({ ...p, [id]: "" }));
      fetchUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };
  const handleRejectUser = async (id) => {
    try {
      await axios.put(`${server}/user/admin-reject-unban-user/${id}`, { adminNote: adminNote[id] || "" }, { withCredentials: true });
      toast.success(t("admin.unban.reject"));
      setAdminNote((p) => ({ ...p, [id]: "" }));
      fetchUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };
  const handleApproveSeller = async (id) => {
    try {
      await axios.put(`${server}/shop/admin-approve-unban-seller/${id}`, { adminNote: adminNote[id] || "" }, { withCredentials: true });
      toast.success(t("admin.unban.approve"));
      setAdminNote((p) => ({ ...p, [id]: "" }));
      fetchSellers();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };
  const handleRejectSeller = async (id) => {
    try {
      await axios.put(`${server}/shop/admin-reject-unban-seller/${id}`, { adminNote: adminNote[id] || "" }, { withCredentials: true });
      toast.success(t("admin.unban.reject"));
      setAdminNote((p) => ({ ...p, [id]: "" }));
      fetchSellers();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const list = tab === "users" ? users : sellers;
  const isUser = tab === "users";

  return (
    <div>
      <AdminHeader />
      <div className="w-full flex">
        <div className="w-[80px] 800px:w-[330px]">
          <AdminSideBar active={9} />
        </div>
        <div className="w-full flex justify-center pt-8 px-4 font-Poppins">
          <div className="w-full max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[22px] font-[800] text-slate-900">{t("admin.unban.title")}</h2>
              <Link to="/admin-users" className="text-[14px] font-[600] text-indigo-600 hover:underline">{t("admin.unban.backToUsers")}</Link>
            </div>
            <div className="flex gap-2 mb-6">
              <button
                className={`px-4 py-2 rounded-xl font-[700] text-[14px] ${tab === "users" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                onClick={() => setTab("users")}
              >
                {t("admin.unban.users")} ({users.length})
              </button>
              <button
                className={`px-4 py-2 rounded-xl font-[700] text-[14px] ${tab === "sellers" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                onClick={() => setTab("sellers")}
              >
                {t("admin.unban.sellers")} ({sellers.length})
              </button>
            </div>
            {loading ? (
              <div className="text-slate-500 py-12 text-center">{t("dashboard.loading")}</div>
            ) : list.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-500">{t("admin.unban.noRequests")}</div>
            ) : (
              <div className="space-y-4">
                {list.map((item) => (
                  <div key={item._id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <p className="font-[800] text-slate-900">{item.name}</p>
                        <p className="text-slate-500 text-[14px]">{item.email}</p>
                        <p className="text-[12px] text-slate-400 mt-1">{t("admin.unban.bannedReason")} {item.bannedReason || "—"}</p>
                        <p className="text-[12px] text-slate-400">{t("admin.unban.requestReason")} {item.unbanRequest?.reason || "—"}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <input
                          placeholder={t("admin.unban.adminNote")}
                          className="w-full 300px:w-[220px] h-9 px-3 rounded-lg border border-slate-200 text-[13px]"
                          value={adminNote[item._id] || ""}
                          onChange={(e) => setAdminNote((p) => ({ ...p, [item._id]: e.target.value }))}
                        />
                        <div className="flex gap-2">
                          <button className="px-4 py-2 rounded-xl bg-green-600 text-white text-[13px] font-[700] hover:bg-green-700" onClick={() => (isUser ? handleApproveUser(item._id) : handleApproveSeller(item._id))}>{t("admin.unban.approve")}</button>
                          <button className="px-4 py-2 rounded-xl bg-red-600 text-white text-[13px] font-[700] hover:bg-red-700" onClick={() => (isUser ? handleRejectUser(item._id) : handleRejectSeller(item._id))}>{t("admin.unban.reject")}</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnbanRequests;
