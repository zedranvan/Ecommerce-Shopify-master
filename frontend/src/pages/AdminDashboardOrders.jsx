import React, { useEffect } from "react";
import AdminHeader from "../components/Layout/AdminHeader";
import AdminSideBar from "../components/Admin/Layout/AdminSideBar";
import { DataGrid } from "@material-ui/data-grid";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfAdmin } from "../redux/actions/order";
import { useLanguage } from "../context/LanguageContext";

const AdminDashboardOrders = () => {
  const dispatch = useDispatch();
  const { t } = useLanguage();

  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order
  );

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
  }, []);

  const columns = [
    { field: "id", headerName: t("admin.table.orderId"), minWidth: 150, flex: 0.7 },
    {
      field: "status",
      headerName: t("admin.table.status"),
      minWidth: 130,
      flex: 0.7,
      renderCell: (params) => {
        const status = params.row.status;
        return (
          <div className="flex items-center h-full">
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-[700] border ${
              status === "Delivered" 
                ? "bg-green-100 text-green-700 border-green-200" 
                : "bg-orange-100 text-orange-700 border-orange-200"
            }`}>
              {t(`admin.table.statusMap.${status}`) || status}
            </span>
          </div>
        );
      },
    },
    {
      field: "itemsQty",
      headerName: t("admin.table.itemsQty"),
      type: "number",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "total",
      headerName: t("admin.table.totalAmount"),
      type: "number",
      minWidth: 130,
      flex: 0.8,
    },
    {
      field: "createdAt",
      headerName: t("admin.table.orderDate"),
      type: "number",
      minWidth: 130,
      flex: 0.8,
    },
  ];

  const row = [];
  adminOrders &&
    adminOrders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item?.cart?.reduce((acc, item) => acc + item.qty, 0),
        total: item?.totalPrice + " $",
        status: item?.status,
        createdAt: item?.createdAt.slice(0, 10),
      });
    });

  return (
    <div>
      <AdminHeader />
      <div className="w-full flex">
        <div className="flex items-start justify-between w-full">
          <div className="w-[80px] 800px:w-[330px]">
            <AdminSideBar active={2} />
          </div>

          <div className="w-full min-h-[45vh] pt-10 rounded flex justify-center font-Poppins">
            <div className="w-[94%] bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
               <div className="p-6 border-b border-slate-50">
                  <h3 className="text-[20px] font-[800] text-slate-900">{t("admin.orders")}</h3>
                  <p className="text-slate-400 text-[13px]">{t("admin.table.descOrders") || "System-wide order monitoring."}</p>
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
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardOrders;
