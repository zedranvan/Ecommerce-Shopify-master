import { DataGrid } from "@material-ui/data-grid";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { AiOutlineDelete } from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import { useDispatch, useSelector } from "react-redux";
import Loader from "../Layout/Loader";
import { server } from "../../server";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext";

const AllCoupons = () => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [coupouns, setCoupouns] = useState([]);
  const [minAmount, setMinAmout] = useState(null);
  const [maxAmount, setMaxAmount] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState(null);
  const [value, setValue] = useState(null);
  const { seller } = useSelector((state) => state.seller);
  const { products } = useSelector((state) => state.products);

  const dispatch = useDispatch();

  useEffect(() => {
    setIsLoading(true);
    axios
      .get(`${server}/coupon/get-coupon/${seller._id}`, {
        withCredentials: true,
      })
      .then((res) => {
        setIsLoading(false);
        setCoupouns(res.data.couponCodes);
      })
      .catch((error) => {
        setIsLoading(false);
      });
  }, [dispatch, seller._id]);

  const handleDelete = async (id) => {
    axios
      .delete(`${server}/coupon/delete-coupon/${id}`, { withCredentials: true })
      .then((res) => {
        toast.success(t("sellerElements.couponDeleted"));
      });
    window.location.reload();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await axios
      .post(
        `${server}/coupon/create-coupon-code`,
        {
          name,
          minAmount,
          maxAmount,
          selectedProducts,
          value,
          shopId: seller._id,
        },
        { withCredentials: true },
      )
      .then((res) => {
        toast.success(t("sellerElements.couponCreated"));
        setOpen(false);
        window.location.reload();
      })
      .catch((error) => {
        toast.error(error.response.data.message);
      });
  };

  const columns = [
    { field: "id", headerName: t("sellerElements.id") || "ID", minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: t("sellerElements.couponCode") || "Coupon Code",
      minWidth: 180,
      flex: 1.4,
      renderCell: (params) => (
        <div className="font-[600] text-slate-900">{params.row.name}</div>
      ),
    },
    {
      field: "price",
      headerName: t("sellerElements.value") || "Value",
      minWidth: 100,
      flex: 0.6,
      renderCell: (params) => (
        <div className="font-[700] text-emerald-600">{params.row.price}</div>
      ),
    },
    {
      field: "Delete",
      flex: 0.8,
      minWidth: 120,
      headerName: t("sellerElements.action") || "Action",
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <div
              className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all cursor-pointer"
              onClick={() => handleDelete(params.id)}
            >
              <AiOutlineDelete size={18} />
            </div>
          </div>
        );
      },
    },
  ];

  const row = [];
  coupouns &&
    coupouns.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        price: item.value + "% Off",
      });
    });

  return (
    <div className="w-full mx-8 pt-1 mt-10">
      {isLoading ? (
        <Loader />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden font-Poppins">
          <div className="p-6 border-b border-slate-50 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-[20px] font-[900] text-slate-900 leading-tight">
                {t("sellerElements.discountCoupons")}
              </h3>
              <p className="text-slate-400 text-[13px] mt-1">
                {t("sellerElements.manageCoupons")}
              </p>
            </div>
            <button
              className="px-6 py-2.5 bg-slate-900 text-white font-[700] rounded-xl hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200 active:scale-95"
              onClick={() => setOpen(true)}
            >
              {t("sellerElements.createCoupon")}
            </button>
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

          {open && (
            <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="w-full max-w-[500px] max-h-[90vh] bg-white rounded-3xl shadow-2xl p-8 overflow-y-auto animate-in fade-in zoom-in duration-200">
                <div className="w-full flex justify-end">
                  <button
                    onClick={() => setOpen(false)}
                    className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors"
                  >
                    <RxCross1 size={20} />
                  </button>
                </div>
                <div className="mb-8">
                  <h5 className="text-[24px] font-[900] text-slate-900">
                    {t("sellerElements.newCouponCode")}
                  </h5>
                  <p className="text-slate-400 text-[14px]">
                    {t("sellerElements.configDiscount")}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                      {t("sellerElements.nameStr")} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={name}
                      className="w-full h-[44px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900"
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. SUMMER2024"
                    />
                  </div>

                  <div>
                    <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                      {t("sellerElements.discountPercentage")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="value"
                      value={value}
                      required
                      className="w-full h-[44px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900"
                      onChange={(e) => setValue(e.target.value)}
                      placeholder="e.g. 10"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                        {t("sellerElements.minAmount")}
                      </label>
                      <input
                        type="number"
                        name="value"
                        value={minAmount}
                        className="w-full h-[44px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900"
                        onChange={(e) => setMinAmout(e.target.value)}
                        placeholder="$ Min"
                      />
                    </div>
                    <div>
                      <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                        {t("sellerElements.maxAmount")}
                      </label>
                      <input
                        type="number"
                        name="value"
                        value={maxAmount}
                        className="w-full h-[44px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900"
                        onChange={(e) => setMaxAmount(e.target.value)}
                        placeholder="$ Max"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block pb-1 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                      {t("sellerElements.targetProduct")}
                    </label>
                    <select
                      className="w-full h-[44px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-slate-900 cursor-pointer"
                      value={selectedProducts}
                      onChange={(e) => setSelectedProducts(e.target.value)}
                    >
                      <option value="">{t("sellerElements.allProducts")}</option>
                      {products &&
                        products.map((i) => (
                          <option value={i.name} key={i.name}>
                            {i.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-[50px] mt-4 bg-slate-900 text-white font-[800] rounded-xl hover:bg-indigo-600 transition-all shadow-lg active:scale-95"
                  >
                    {t("sellerElements.addCouponBtn")}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AllCoupons;
