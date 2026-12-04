import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { server } from "../../server";
import { toast } from "react-toastify";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { getAllUsers } from "../../redux/actions/user";
import { useDispatch } from "react-redux";
import { useLanguage } from "../../context/LanguageContext";

const AddUser = () => {
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name?.trim() || !form.email?.trim() || !form.password) {
      toast.error(t("admin.userManagement.plsFill"));
      return;
    }
    if (form.password.length < 4) {
      toast.error(t("admin.addUser.passwordShort"));
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `${server}/user/admin-create-user`,
        {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        },
        { withCredentials: true }
      );
      toast.success(t("admin.addUser.success"));
      setForm({ name: "", email: "", password: "" });
      dispatch(getAllUsers());
    } catch (error) {
      toast.error(error.response?.data?.message || t("admin.addUser.failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full p-4 800px:p-8 font-Poppins">
      <div className="flex flex-col 800px:flex-row 800px:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[22px] font-[800] text-slate-900">{t("admin.addUser.title")}</h1>
          <p className="text-slate-500 text-[14px]">{t("admin.addUser.desc")}</p>
        </div>
        <Link
          to="/admin-users"
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-[600] rounded-xl hover:bg-slate-50 transition-all"
        >
          {t("admin.addUser.backToAll")}
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 800px:p-8 max-w-[600px]">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[13px] font-[700] text-slate-600 mb-2">{t("admin.addUser.name")}</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. John Doe"
              className="w-full h-[48px] px-4 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-[700] text-slate-600 mb-2">{t("admin.addUser.email")}</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="user@example.com"
              className="w-full h-[48px] px-4 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-[700] text-slate-600 mb-2">{t("admin.addUser.password")}</label>
            <div className="relative">
              <input
                type={visible ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••"
                className="w-full h-[48px] px-4 pr-12 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                required
                minLength={4}
              />
              <button
                type="button"
                onClick={() => setVisible(!visible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {visible ? <AiOutlineEyeInvisible size={20} /> : <AiOutlineEye size={20} />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] bg-slate-900 text-white font-[700] rounded-xl hover:bg-slate-800 transition-all disabled:opacity-70"
          >
            {loading ? t("admin.addUser.creating") : t("admin.addUser.create")}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
