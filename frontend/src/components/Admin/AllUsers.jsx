import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllUsers } from "../../redux/actions/user";
import { DataGrid } from "@material-ui/data-grid";
import {
  AiOutlineDelete,
  AiOutlineWarning,
  AiOutlineStop,
} from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import { Link } from "react-router-dom";
import axios from "axios";
import { server } from "../../server";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext";

const AllUsers = () => {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const { users } = useSelector((state) => state.user);
  const [open, setOpen] = useState(false);
  const [openWarn, setOpenWarn] = useState(false);
  const [openBan, setOpenBan] = useState(false);
  const [userId, setUserId] = useState("");
  const [warnMessage, setWarnMessage] = useState("");
  const [banReason, setBanReason] = useState("");

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);

  const handleDelete = async (id) => {
    await axios
      .delete(`${server}/user/delete-user/${id}`, { withCredentials: true })
      .then((res) => {
        toast.success(res.data.message);
      });
    setOpen(false);
    dispatch(getAllUsers());
  };

  const handleWarn = async () => {
    if (!warnMessage.trim()) {
      toast.error(t("admin.userManagement.warningPlaceholder"));
      return;
    }
    try {
      await axios.post(
        `${server}/user/admin-warn-user/${userId}`,
        { message: warnMessage.trim() },
        { withCredentials: true },
      );
      toast.success(t("admin.userManagement.sendWarning")); // Simple success
      setOpenWarn(false);
      setWarnMessage("");
      setUserId("");
      dispatch(getAllUsers());
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const handleBan = async () => {
    try {
      await axios.put(
        `${server}/user/admin-ban-user/${userId}`,
        { reason: banReason || "Violation" },
        { withCredentials: true },
      );
      toast.success(t("admin.userManagement.banTitle"));
      setOpenBan(false);
      setBanReason("");
      setUserId("");
      dispatch(getAllUsers());
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const columns = [
    { field: "id", headerName: t("admin.table.orderId"), minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: t("admin.table.name"),
      minWidth: 150,
      flex: 0.8,
      renderCell: (params) => (
        <div className="font-[600] text-slate-900">{params.row.name}</div>
      ),
    },
    {
      field: "email",
      headerName: t("admin.table.email"),
      minWidth: 150,
      flex: 1.0,
    },
    {
      field: "role",
      headerName: t("admin.table.role"),
      minWidth: 130,
      flex: 0.7,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-[800] uppercase border ${
              params.row.role === "Admin"
                ? "bg-indigo-50 text-indigo-700 border-indigo-100"
                : "bg-slate-50 text-slate-600 border-slate-100"
            }`}
          >
            {params.row.role}
          </span>
        </div>
      ),
    },
    {
      field: "status",
      headerName: t("admin.table.status"),
      minWidth: 100,
      flex: 0.5,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          {params.row.banned ? (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-[700] bg-red-100 text-red-700 border border-red-200">
              {t("admin.userManagement.banned")}
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-[700] bg-green-100 text-green-700 border border-green-200">
              {t("admin.userManagement.active")}
            </span>
          )}
        </div>
      ),
    },
    {
      field: "joinedAt",
      headerName: t("admin.table.joined"),
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: " ",
      flex: 0.9,
      minWidth: 140,
      headerName: t("admin.table.action"),
      sortable: false,
      renderCell: (params) => {
        if (params.row.role === "Admin") return null;
        return (
          <div className="flex items-center gap-1 h-full">
            <div
              className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 transition-all cursor-pointer"
              title={t("admin.table.warn")}
              onClick={() => {
                setUserId(params.id);
                setOpenWarn(true);
              }}
            >
              <AiOutlineWarning size={18} />
            </div>
            <div
              className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all cursor-pointer"
              title={t("admin.table.ban")}
              onClick={() => {
                setUserId(params.id);
                setOpenBan(true);
              }}
            >
              <AiOutlineStop size={18} />
            </div>
            <div
              className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
              title={t("admin.table.delete")}
              onClick={() => {
                setUserId(params.id);
                setOpen(true);
              }}
            >
              <AiOutlineDelete size={18} />
            </div>
          </div>
        );
      },
    },
  ];

  const row = [];
  users &&
    users.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        email: item.email,
        role: item.role,
        banned: item.banned,
        joinedAt: item.createdAt?.slice(0, 10) || "",
      });
    });

  return (
    <div className="w-full flex justify-center pt-8">
      <div className="w-[97%]">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden font-Poppins">
          <div className="p-6 border-b border-slate-50 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-[20px] font-[900] text-slate-900 leading-tight">
                {t("admin.userManagement.title")}
              </h3>
              <p className="text-slate-400 text-[13px] mt-1">
                {t("admin.userManagement.desc")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/admin-add-user"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-[13px] font-[700] hover:bg-indigo-700 transition-all active:scale-95"
              >
                {t("admin.userManagement.addUser")}
              </Link>
              <Link
                to="/admin-unban-requests"
                className="px-4 py-2 rounded-xl bg-amber-100 text-amber-800 text-[13px] font-[700] hover:bg-amber-200 transition-all active:scale-95"
              >
                {t("admin.unbanRequests")}
              </Link>
            </div>
          </div>
          <div className="px-4 pb-4">
            <DataGrid
              rows={row}
              columns={columns}
              pageSize={10}
              disableSelectionOnClick
              autoHeight
              disableColumnMenu
              disableColumnFilter
              disableColumnSelector
              className="border-none !text-slate-600 [&_.MuiDataGrid-columnHeaders]:bg-slate-50 [&_.MuiDataGrid-columnHeaders]:border-b [&_.MuiDataGrid-columnHeaders]:border-slate-100 [&_.MuiDataGrid-columnHeaderTitle]:font-[800] [&_.MuiDataGrid-columnHeaderTitle]:text-[11px] [&_.MuiDataGrid-columnHeaderTitle]:text-slate-400 [&_.MuiDataGrid-columnHeaderTitle]:uppercase [&_.MuiDataGrid-columnHeaderTitle]:tracking-wider [&_.MuiDataGrid-cell]:border-b [&_.MuiDataGrid-cell]:border-slate-50 [&_.MuiDataGrid-row:hover]:bg-slate-50/50"
            />
          </div>
        </div>

        {open && (
          <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[400px] bg-white rounded-3xl shadow-2xl p-8">
              <div className="w-full flex justify-end">
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400"
                >
                  <RxCross1 size={20} />
                </button>
              </div>
              <div className="text-center">
                <div className="w-[60px] h-[60px] bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AiOutlineDelete size={30} />
                </div>
                <h3 className="text-[20px] font-[800] text-slate-900 mb-2">
                  {t("admin.userManagement.deleteTitle")}
                </h3>
                <p className="text-slate-500 text-[14px] mb-8">
                  {t("admin.userManagement.deleteDesc")}
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  className="flex-1 h-[45px] bg-slate-50 text-slate-600 font-[700] rounded-xl hover:bg-slate-100"
                  onClick={() => setOpen(false)}
                >
                  {t("admin.userManagement.cancel")}
                </button>
                <button
                  className="flex-1 h-[45px] bg-red-600 text-white font-[700] rounded-xl hover:bg-red-700"
                  onClick={() => handleDelete(userId)}
                >
                  {t("admin.userManagement.confirmDelete")}
                </button>
              </div>
            </div>
          </div>
        )}

        {openWarn && (
          <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[420px] bg-white rounded-3xl shadow-2xl p-8">
              <div className="w-full flex justify-end">
                <button
                  onClick={() => {
                    setOpenWarn(false);
                    setWarnMessage("");
                    setUserId("");
                  }}
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400"
                >
                  <RxCross1 size={20} />
                </button>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                  <AiOutlineWarning size={24} />
                </div>
                <h3 className="text-[18px] font-[800] text-slate-900">
                  {t("admin.userManagement.sendWarning")}
                </h3>
              </div>
              <p className="text-slate-500 text-[13px] mb-3">
                {t("admin.userManagement.warningDesc")}
              </p>
              <textarea
                value={warnMessage}
                onChange={(e) => setWarnMessage(e.target.value)}
                placeholder={t("admin.userManagement.warningPlaceholder")}
                className="w-full h-[100px] px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-[14px] resize-none outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
              <div className="flex gap-4 mt-4">
                <button
                  className="flex-1 h-[45px] bg-slate-50 text-slate-600 font-[700] rounded-xl hover:bg-slate-100"
                  onClick={() => {
                    setOpenWarn(false);
                    setWarnMessage("");
                  }}
                >
                  {t("admin.userManagement.cancel")}
                </button>
                <button
                  className="flex-1 h-[45px] bg-amber-500 text-white font-[700] rounded-xl hover:bg-amber-600"
                  onClick={handleWarn}
                >
                  {t("admin.userManagement.sendWarning")}
                </button>
              </div>
            </div>
          </div>
        )}

        {openBan && (
          <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[420px] bg-white rounded-3xl shadow-2xl p-8">
              <div className="w-full flex justify-end">
                <button
                  onClick={() => {
                    setOpenBan(false);
                    setBanReason("");
                    setUserId("");
                  }}
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400"
                >
                  <RxCross1 size={20} />
                </button>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
                  <AiOutlineStop size={24} />
                </div>
                <h3 className="text-[18px] font-[800] text-slate-900">
                  {t("admin.userManagement.banTitle")}
                </h3>
              </div>
              <p className="text-slate-500 text-[13px] mb-3">
                {t("admin.userManagement.banDesc")}
              </p>
              <input
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder={t("admin.userManagement.banPlaceholder")}
                className="w-full h-[44px] px-4 rounded-xl border border-slate-200 text-slate-800 text-[14px] outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
              <div className="flex gap-4 mt-4">
                <button
                  className="flex-1 h-[45px] bg-slate-50 text-slate-600 font-[700] rounded-xl hover:bg-slate-100"
                  onClick={() => {
                    setOpenBan(false);
                    setBanReason("");
                  }}
                >
                  {t("admin.userManagement.cancel")}
                </button>
                <button
                  className="flex-1 h-[45px] bg-red-600 text-white font-[700] rounded-xl hover:bg-red-700"
                  onClick={handleBan}
                >
                  {t("admin.userManagement.banTitle")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllUsers;
