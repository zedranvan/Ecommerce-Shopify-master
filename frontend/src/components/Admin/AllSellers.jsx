import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid } from "@material-ui/data-grid";
import { AiOutlineDelete, AiOutlineEye, AiOutlineStop, AiOutlineEdit } from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import axios from "axios";
import { server } from "../../server";
import { toast } from "react-toastify";
import { getAllSellers } from "../../redux/actions/sellers";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";

const AllSellers = () => {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const { sellers } = useSelector((state) => state.seller);
  const [open, setOpen] = useState(false);
  const [openBan, setOpenBan] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [userId, setUserId] = useState("");
  const [banReason, setBanReason] = useState("");
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    address: "",
    phoneNumber: "",
    zipCode: "",
    description: "",
    newPassword: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editTouched, setEditTouched] = useState({});
  const [editErrors, setEditErrors] = useState({});

  const validateEditField = (name, value) => {
    switch (name) {
      case "name":
        return !value?.trim() ? "Shop name is required" : "";
      case "email": {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value?.trim()) return "Email is required";
        return !emailRegex.test(value.trim()) ? "Please enter a valid email address" : "";
      }
      case "address":
        return !value?.trim() ? "Address is required" : "";
      case "phoneNumber": {
        const str = String(value).trim();
        if (!str) return "Phone number is required";
        if (!/^\d+$/.test(str)) return "Phone must contain only numbers";
        if (str.length < 6 || str.length > 15) return "Phone should be 6–15 digits";
        return "";
      }
      case "zipCode": {
        const str = String(value).trim();
        if (!str) return "Zip code is required";
        if (!/^\d+$/.test(str)) return "Zip code must contain only numbers";
        if (str.length < 3 || str.length > 10) return "Zip code should be 3–10 digits";
        return "";
      }
      case "newPassword":
        if (!value?.trim()) return "";
        return value.length < 6 ? "Password must be at least 6 characters" : "";
      default:
        return "";
    }
  };

  const setEditTouchedField = (name) => {
    setEditTouched((prev) => ({ ...prev, [name]: true }));
    const value = editForm[name];
    setEditErrors((prev) => ({ ...prev, [name]: validateEditField(name, value) }));
  };

  const runEditValidation = (name, value) => {
    setEditErrors((prev) => ({ ...prev, [name]: validateEditField(name, value) }));
  };

  useEffect(() => {
    dispatch(getAllSellers());
  }, [dispatch]);

  const handleDelete = async (id) => {
    await axios
      .delete(`${server}/shop/delete-seller/${id}`, { withCredentials: true })
      .then((res) => toast.success(res.data.message));
    setOpen(false);
    dispatch(getAllSellers());
  };

  const handleBan = async () => {
    try {
      await axios.put(
        `${server}/shop/admin-ban-seller/${userId}`,
        { reason: banReason || "Violation" },
        { withCredentials: true },
      );
      toast.success(t("admin.sellerManagement.banTitle"));
      setOpenBan(false);
      setBanReason("");
      setUserId("");
      dispatch(getAllSellers());
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const openEditModal = (id) => {
    const seller = sellers?.find((s) => s._id === id);
    if (!seller) return;
    setUserId(id);
    setEditForm({
      name: seller.name || "",
      email: seller.email || "",
      address: seller.address || "",
      phoneNumber: seller.phoneNumber ?? "",
      zipCode: seller.zipCode ?? "",
      description: seller.description || "",
      newPassword: "",
    });
    setEditTouched({});
    setEditErrors({});
    setOpenEdit(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    if (editTouched[name]) runEditValidation(name, value);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    (["name", "email", "address", "phoneNumber", "zipCode"]).forEach((f) => {
      errs[f] = validateEditField(f, editForm[f]);
    });
    if (editForm.newPassword) errs.newPassword = validateEditField("newPassword", editForm.newPassword);
    setEditErrors(errs);
    setEditTouched({ name: true, email: true, address: true, phoneNumber: true, zipCode: true, newPassword: true });
    const hasError = Object.values(errs).some((msg) => msg);
    if (hasError) {
      toast.error("Format errors.");
      return;
    }
    setEditLoading(true);
    try {
      const body = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        address: editForm.address.trim(),
        phoneNumber: editForm.phoneNumber,
        zipCode: editForm.zipCode,
        description: editForm.description?.trim() || "",
      };
      if (editForm.newPassword?.trim()) body.newPassword = editForm.newPassword.trim();
      const res = await axios.put(
        `${server}/shop/admin-update-seller/${userId}`,
        body,
        { withCredentials: true },
      );
      toast.success(res.data?.message || "Success");
      setOpenEdit(false);
      setUserId("");
      dispatch(getAllSellers());
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Failed");
    } finally {
      setEditLoading(false);
    }
  };

  const columns = [
    { field: "id", headerName: t("admin.table.orderId"), minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: t("admin.sellerManagement.shopName"),
      minWidth: 150,
      flex: 1.0,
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
      field: "address",
      headerName: t("admin.sellerManagement.address"),
      minWidth: 130,
      flex: 0.8,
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
      field: "  ",
      flex: 0.6,
      minWidth: 80,
      headerName: t("admin.table.action"),
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/shop/preview/${params.id}`}>
              <div
               title={t("dashboard.viewShop")}
               className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer">
                <AiOutlineEye size={18} />
              </div>
            </Link>
          </div>
        );
      },
    },
    {
      field: " ",
      flex: 0.9,
      minWidth: 160,
      headerName: t("admin.table.action"),
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center gap-1 h-full">
            <div
              className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-all cursor-pointer"
              title={t("admin.sellerManagement.editSeller")}
              onClick={() => openEditModal(params.id)}
            >
              <AiOutlineEdit size={18} />
            </div>
            <div
              className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all cursor-pointer"
              title={t("admin.sellerManagement.banTitle")}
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
  sellers &&
    sellers.forEach((item) => {
      row.push({
        id: item._id,
        name: item?.name,
        email: item?.email,
        banned: item.banned,
        joinedAt: item.createdAt?.slice(0, 10) || "",
        address: item.address,
      });
    });

  return (
    <div className="w-full flex justify-center pt-8">
      <div className="w-[97%]">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden font-Poppins">
          <div className="p-6 border-b border-slate-50 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-[20px] font-[900] text-slate-900 leading-tight">
                {t("admin.sellerManagement.title")}
              </h3>
              <p className="text-slate-400 text-[13px] mt-1">
                {t("admin.sellerManagement.desc")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/admin-add-seller"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-[13px] font-[700] hover:bg-indigo-700"
              >
                {t("admin.sellerManagement.addSeller")}
              </Link>
              <Link
                to="/admin-unban-requests"
                className="px-4 py-2 rounded-xl bg-amber-100 text-amber-800 text-[13px] font-[700] hover:bg-amber-200"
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
            <div className="w-full max-w-[400px] bg-white rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
              <div className="w-full flex justify-end">
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors"
                >
                  <RxCross1 size={20} />
                </button>
              </div>
              <div className="text-center">
                <div className="w-[60px] h-[60px] bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AiOutlineDelete size={30} />
                </div>
                <h3 className="text-[20px] font-[800] text-slate-900 mb-2">
                  {t("admin.sellerManagement.deleteTitle")}
                </h3>
                <p className="text-slate-500 text-[14px] mb-8">
                  {t("admin.sellerManagement.deleteDesc")}
                </p>
              </div>
              <div className="flex gap-4">
                <button
                  className="flex-1 h-[45px] bg-slate-50 text-slate-600 font-[700] rounded-xl hover:bg-slate-100 transition-all"
                  onClick={() => setOpen(false)}
                >
                  {t("admin.userManagement.cancel")}
                </button>
                <button
                  className="flex-1 h-[45px] bg-red-600 text-white font-[700] rounded-xl hover:bg-red-700"
                  onClick={() => handleDelete(userId)}
                >
                  {t("admin.sellerManagement.confirmDelete")}
                </button>
              </div>
            </div>
          </div>
        )}

        {openEdit && (
          <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-[500px] bg-white rounded-3xl shadow-2xl p-6 my-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[18px] font-[800] text-slate-900">{t("admin.sellerManagement.editSeller")}</h3>
                <button
                  onClick={() => { setOpenEdit(false); setUserId(""); }}
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400"
                >
                  <RxCross1 size={20} />
                </button>
              </div>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-[12px] font-[700] text-slate-500 mb-1">{t("admin.sellerManagement.shopName")} *</label>
                  <input
                    type="text"
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    onBlur={() => setEditTouchedField("name")}
                    className={`w-full h-[44px] px-4 rounded-xl border text-[14px] outline-none focus:ring-2 ${
                      editErrors.name
                        ? "border-red-400 focus:ring-red-500/20 focus:border-red-500"
                        : editTouched.name
                        ? "border-green-400 focus:ring-green-500/20 focus:border-green-500"
                        : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                    }`}
                    required
                  />
                  {editTouched.name && (
                    <p className={`mt-1 text-[12px] ${editErrors.name ? "text-red-500" : "text-green-600"}`}>
                      {editErrors.name || "OK"}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[12px] font-[700] text-slate-500 mb-1">{t("admin.sellerManagement.email")} *</label>
                  <input
                    type="email"
                    name="email"
                    value={editForm.email}
                    onChange={handleEditChange}
                    onBlur={() => setEditTouchedField("email")}
                    className={`w-full h-[44px] px-4 rounded-xl border text-[14px] outline-none focus:ring-2 ${
                      editErrors.email
                        ? "border-red-400 focus:ring-red-500/20 focus:border-red-500"
                        : editTouched.email
                        ? "border-green-400 focus:ring-green-500/20 focus:border-green-500"
                        : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                    }`}
                    required
                  />
                  {editTouched.email && (
                    <p className={`mt-1 text-[12px] ${editErrors.email ? "text-red-500" : "text-green-600"}`}>
                      {editErrors.email || "OK"}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[12px] font-[700] text-slate-500 mb-1">{t("admin.sellerManagement.address")} *</label>
                  <input
                    type="text"
                    name="address"
                    value={editForm.address}
                    onChange={handleEditChange}
                    onBlur={() => setEditTouchedField("address")}
                    className={`w-full h-[44px] px-4 rounded-xl border text-[14px] outline-none focus:ring-2 ${
                      editErrors.address
                        ? "border-red-400 focus:ring-red-500/20 focus:border-red-500"
                        : editTouched.address
                        ? "border-green-400 focus:ring-green-500/20 focus:border-green-500"
                        : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                    }`}
                    required
                  />
                  {editTouched.address && (
                    <p className={`mt-1 text-[12px] ${editErrors.address ? "text-red-500" : "text-green-600"}`}>
                      {editErrors.address || "OK"}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-[700] text-slate-500 mb-1">{t("admin.sellerManagement.phone")} *</label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={editForm.phoneNumber}
                      onChange={handleEditChange}
                      onBlur={() => setEditTouchedField("phoneNumber")}
                      className={`w-full h-[44px] px-4 rounded-xl border text-[14px] outline-none focus:ring-2 ${
                        editErrors.phoneNumber
                          ? "border-red-400 focus:ring-red-500/20 focus:border-red-500"
                          : editTouched.phoneNumber
                          ? "border-green-400 focus:ring-green-500/20 focus:border-green-500"
                          : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                      }`}
                      required
                    />
                    {editTouched.phoneNumber && (
                      <p className={`mt-1 text-[12px] ${editErrors.phoneNumber ? "text-red-500" : "text-green-600"}`}>
                        {editErrors.phoneNumber || "OK"}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[12px] font-[700] text-slate-500 mb-1">{t("admin.sellerManagement.zip")} *</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={editForm.zipCode}
                      onChange={handleEditChange}
                      onBlur={() => setEditTouchedField("zipCode")}
                      className={`w-full h-[44px] px-4 rounded-xl border text-[14px] outline-none focus:ring-2 ${
                        editErrors.zipCode
                          ? "border-red-400 focus:ring-red-500/20 focus:border-red-500"
                          : editTouched.zipCode
                          ? "border-green-400 focus:ring-green-500/20 focus:border-green-500"
                          : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                      }`}
                      required
                    />
                    {editTouched.zipCode && (
                      <p className={`mt-1 text-[12px] ${editErrors.zipCode ? "text-red-500" : "text-green-600"}`}>
                        {editErrors.zipCode || "OK"}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-[700] text-slate-500 mb-1">{t("admin.sellerManagement.descLabel")}</label>
                  <textarea
                    name="description"
                    value={editForm.description}
                    onChange={handleEditChange}
                    rows={2}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-[700] text-slate-500 mb-1">{t("admin.sellerManagement.newPass")}</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={editForm.newPassword}
                    onChange={handleEditChange}
                    onBlur={() => setEditTouchedField("newPassword")}
                    className={`w-full h-[44px] px-4 rounded-xl border text-[14px] outline-none focus:ring-2 ${
                      editErrors.newPassword
                        ? "border-red-400 focus:ring-red-500/20 focus:border-red-500"
                        : editTouched.newPassword && editForm.newPassword
                        ? "border-green-400 focus:ring-green-500/20 focus:border-green-500"
                        : "border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500"
                    }`}
                  />
                  {editTouched.newPassword && editForm.newPassword && (
                    <p className={`mt-1 text-[12px] ${editErrors.newPassword ? "text-red-500" : "text-green-600"}`}>
                      {editErrors.newPassword || "OK"}
                    </p>
                  )}
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setOpenEdit(false); setUserId(""); }}
                    className="flex-1 h-[45px] bg-slate-100 text-slate-600 font-[700] rounded-xl hover:bg-slate-200"
                  >
                    {t("admin.userManagement.cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={editLoading}
                    className="flex-1 h-[45px] bg-indigo-600 text-white font-[700] rounded-xl hover:bg-indigo-700 disabled:opacity-70"
                  >
                    {editLoading ? t("admin.sellerManagement.saving") : t("admin.sellerManagement.save")}
                  </button>
                </div>
              </form>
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
                  {t("admin.sellerManagement.banTitle")}
                </h3>
              </div>
              <p className="text-slate-500 text-[13px] mb-3">
                {t("admin.sellerManagement.banDesc")}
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
                  {t("admin.sellerManagement.banTitle")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllSellers;
