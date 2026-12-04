import { DataGrid } from "@material-ui/data-grid";
import React, { useEffect, useState } from "react";
import { AiOutlineEye, AiOutlineStop, AiOutlineCheckCircle } from "react-icons/ai";
import { Link } from "react-router-dom";
import axios from "axios";
import { server } from "../../server";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext";

const AllProducts = () => {
  const [data, setData] = useState([]);
  const { t } = useLanguage();

  const fetchProducts = () => {
    axios.get(`${server}/product/admin-all-products`, { withCredentials: true }).then((res) => {
      setData(res.data.products || []);
    });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelist = async (id) => {
    try {
      const reason = window.prompt(t("admin.productManagement.delist") + " Reason:") || "Violation";
      await axios.put(`${server}/product/admin-delist-product/${id}`, { reason }, { withCredentials: true });
      toast.success(t("admin.productManagement.delist"));
      fetchProducts();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const handleRelist = async (id) => {
    try {
      await axios.put(`${server}/product/admin-relist-product/${id}`, {}, { withCredentials: true });
      toast.success(t("admin.productManagement.relist"));
      fetchProducts();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const columns = [
    { field: "id", headerName: t("admin.table.orderId"), minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: t("admin.table.name"),
      minWidth: 180,
      flex: 1.4,
      renderCell: (params) => (
        <div className="font-[600] text-slate-900">{params.row.name}</div>
      ),
    },
    {
      field: "price",
      headerName: t("admin.productManagement.price"),
      minWidth: 100,
      flex: 0.6,
      renderCell: (params) => (
        <div className="font-[700] text-indigo-600">${params.row.price}</div>
      ),
    },
    {
      field: "Stock",
      headerName: t("admin.productManagement.stock"),
      type: "number",
      minWidth: 80,
      flex: 0.5,
      renderCell: (params) => {
        const stock = params.row.Stock;
        return (
          <div
            className={`font-[700] ${stock < 10 ? "text-red-500" : "text-green-500"}`}
          >
            {stock}
          </div>
        );
      },
    },
    {
      field: "sold",
      headerName: t("admin.productManagement.sold"),
      type: "number",
      minWidth: 100,
      flex: 0.5,
    },
    {
      field: "status",
      headerName: t("admin.table.status"),
      minWidth: 100,
      flex: 0.5,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          {params.row.status === "delisted" ? (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-[700] bg-red-100 text-red-700 border border-red-200">
              {t("admin.productManagement.delisted")}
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
      field: "Preview",
      flex: 0.6,
      minWidth: 80,
      headerName: t("admin.table.action"),
      sortable: false,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <Link to={`/product/${params.id}`}>
            <div
             title={t("dashboard.viewShop")}
             className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer">
              <AiOutlineEye size={18} />
            </div>
          </Link>
        </div>
      ),
    },
    {
      field: "action",
      flex: 0.7,
      minWidth: 100,
      headerName: t("admin.table.action"),
      sortable: false,
      renderCell: (params) => (
        <div className="flex items-center gap-1 h-full">
          {params.row.status === "delisted" ? (
            <div className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 cursor-pointer" title={t("admin.productManagement.relist")} onClick={() => handleRelist(params.id)}>
              <AiOutlineCheckCircle size={18} />
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer" title={t("admin.productManagement.delist")} onClick={() => handleDelist(params.id)}>
              <AiOutlineStop size={18} />
            </div>
          )}
        </div>
      ),
    },
  ];

  const row = [];
  data &&
    data.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        price: item.discountPrice,
        Stock: item.stock,
        sold: item?.sold_out,
        status: item.status || "active",
      });
    });

  return (
    <div className="w-full mx-8 pt-1 mt-10">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden font-Poppins">
        <div className="p-6 border-b border-slate-50">
          <h3 className="text-[20px] font-[800] text-slate-900">
            {t("admin.productManagement.title")}
          </h3>
          <p className="text-slate-400 text-[13px]">
            {t("admin.productManagement.desc")}
          </p>
        </div>
        <div className="px-4">
          <DataGrid
            rows={row}
            columns={columns}
            pageSize={10}
            disableSelectionOnClick
            autoHeight
            className="border-none !text-slate-600"
          />
        </div>
      </div>
    </div>
  );
};

export default AllProducts;
