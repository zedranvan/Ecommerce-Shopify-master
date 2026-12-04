import { DataGrid } from "@material-ui/data-grid";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Loader from "../Layout/Loader";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { AiOutlineArrowRight } from "react-icons/ai";
import { useLanguage } from "../../context/LanguageContext";

const AllOrders = () => {
  const { t } = useLanguage();
  const { orders, isLoading } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getAllOrdersOfShop(seller._id));
  }, [dispatch, seller._id]);

  const columns = [
    { field: "id", headerName: t("admin.table.orderId") || "Order ID", minWidth: 150, flex: 0.7 },
    {
      field: "status",
      headerName: t("admin.table.status") || "Status",
      minWidth: 130,
      flex: 0.7,
      renderCell: (params) => {
        const status = params.row.status;
        const getStatusStyle = (s) => {
          switch (s) {
            case "Completed":
              return "bg-emerald-100 text-emerald-700 border-emerald-200";
            case "Delivered":
              return "bg-green-100 text-green-700 border-green-200";
            case "Processing":
              return "bg-blue-100 text-blue-700 border-blue-200";
            case "Transferred to delivery partner":
              return "bg-orange-100 text-orange-700 border-orange-200";
            case "Shipping":
              return "bg-indigo-100 text-indigo-700 border-indigo-200";
            default:
              return "bg-slate-100 text-slate-700 border-slate-200";
          }
        };
        return (
          <div className="flex items-center h-full">
            <span
              className={`px-3 py-1 rounded-full text-[12px] font-[700] border ${getStatusStyle(status)}`}
            >
              {t(`admin.table.statusMap.${status}`) || status}
            </span>
          </div>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: t("admin.table.itemsQty") || "Items Qty",
      type: "number",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "total",
      headerName: t("admin.table.total") || "Total",
      type: "number",
      minWidth: 130,
      flex: 0.8,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <span className="font-[700] text-slate-900">${params.row.total}</span>
        </div>
      ),
    },
    {
      field: "payment",
      headerName: "Payment",
      minWidth: 110,
      flex: 0.6,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-[700] border ${
              params.row.paymentStatus === "Succeeded"
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-amber-100 text-amber-700 border-amber-200"
            }`}
          >
            {params.row.paymentStatus === "Succeeded" ? "Paid" : "Unpaid"}
          </span>
        </div>
      ),
    },
    {
      field: " ",
      flex: 1,
      minWidth: 150,
      headerName: t("admin.table.action") || "Action",
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/order/${params.row.id}`}>
              <div className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer">
                <AiOutlineArrowRight size={18} />
              </div>
            </Link>
          </div>
        );
      },
    },
  ];

  const row = [];
  orders &&
    orders.forEach((item) => {
      row.push({
        id: item._id,
        paymentStatus: item.paymentInfo?.status,
        itemsQty: item.cart.length,
        total: item.totalPrice,
        status: item.status,
      });
    });

  return (
    <div className="w-full mx-8 pt-1 mt-10">
      {isLoading ? (
        <Loader />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden font-Poppins">
          <div className="p-6 border-b border-slate-50">
            <h3 className="text-[20px] font-[900] text-slate-900 leading-tight">
              Order Fulfillment
            </h3>
            <p className="text-slate-400 text-[13px] mt-1">
              Manage and process your store's recent marketplace sales and
              fulfillment status.
            </p>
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
      )}
    </div>
  );
};

export default AllOrders;
