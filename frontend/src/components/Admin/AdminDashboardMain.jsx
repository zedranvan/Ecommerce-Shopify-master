import React, { useEffect } from "react";
import { AiOutlineArrowRight, AiOutlineMoneyCollect } from "react-icons/ai";
import { MdBorderClear } from "react-icons/md";
import { Link } from "react-router-dom";
import { DataGrid } from "@material-ui/data-grid";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfAdmin } from "../../redux/actions/order";
import Loader from "../Layout/Loader";
import { getAllSellers } from "../../redux/actions/sellers";
import { useLanguage } from "../../context/LanguageContext";

const AdminDashboardMain = () => {
  const dispatch = useDispatch();
  const { t } = useLanguage();

  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order,
  );
  const { sellers } = useSelector((state) => state.seller);

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
    dispatch(getAllSellers());
  }, [dispatch]);

  const adminEarning =
    adminOrders &&
    adminOrders.reduce((acc, item) => acc + item.totalPrice * 0.1, 0);

  const adminBalance = adminEarning?.toFixed(2);

  const columns = [
    { field: "id", headerName: t("admin.table.orderId"), minWidth: 150, flex: 0.7 },
    {
      field: "status",
      headerName: t("admin.table.status"),
      minWidth: 130,
      flex: 0.7,
      renderCell: (params) => {
        const status = params.row.status;
        const getStatusStyle = (s) => {
          switch (s) {
            case "Delivered":
              return "bg-green-100 text-green-700 border-green-200";
            case "Processing":
              return "bg-blue-100 text-blue-700 border-blue-200";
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
      headerName: t("admin.table.itemsQty"),
      type: "number",
      minWidth: 130,
      flex: 0.7,
    },
    {
      field: "total",
      headerName: t("admin.table.total"),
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
      field: "createdAt",
      headerName: t("admin.table.orderDate"),
      type: "number",
      minWidth: 130,
      flex: 0.8,
      renderCell: (params) => (
        <div className="flex items-center h-full">
          <span className="text-slate-500">{params.row.createdAt}</span>
        </div>
      ),
    },
    {
      field: " ",
      flex: 1,
      minWidth: 120,
      headerName: t("admin.table.action"),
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
  adminOrders &&
    adminOrders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item?.cart?.reduce((acc, item) => acc + item.qty, 0),
        total: item?.totalPrice,
        status: item?.status,
        createdAt: item?.createdAt.slice(0, 10),
      });
    });

  return (
    <>
      {adminOrderLoading ? (
        <Loader />
      ) : (
        <div className="w-full p-8 font-Poppins bg-[#f8fafc] min-h-screen">
          <div className="mb-8">
            <h2 className="text-[28px] font-[900] text-slate-900">
              {t("admin.analyticsTitle")}
            </h2>
            <p className="text-slate-400 text-[14px]">
              {t("admin.analyticsSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {/* Total Earning */}
            <div className="bg-slate-900 p-6 rounded-3xl shadow-xl shadow-slate-200 overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 group-hover:bg-indigo-500/20 transition-colors duration-500"></div>
              <div className="relative z-10 text-white">
                <div className="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 backdrop-blur-md">
                  <AiOutlineMoneyCollect
                    size={26}
                    className="text-indigo-300"
                  />
                </div>
                <h4 className="text-slate-400 text-[14px] font-[600] uppercase tracking-wider">
                  {t("admin.totalRevenue")}
                </h4>
                <h3 className="text-[32px] font-[900] mt-1">${adminBalance}</h3>
                <p className="text-indigo-300 text-[12px] mt-4 font-[600]">
                  {t("admin.commissionInfo")}
                </p>
              </div>
            </div>

            {/* Sellers Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 group-hover:bg-slate-100 transition-colors duration-500"></div>
              <div className="relative z-10">
                <div className="bg-slate-100 w-12 h-12 rounded-2xl flex items-center justify-center text-slate-800 mb-4">
                  <MdBorderClear size={26} />
                </div>
                <h4 className="text-slate-400 text-[14px] font-[600] uppercase tracking-wider">
                  {t("admin.activeSellers")}
                </h4>
                <h3 className="text-[32px] font-[900] text-slate-900 mt-1">
                  {sellers?.length || 0}
                </h3>
                <div className="mt-6">
                  <Link
                    to="/admin-sellers"
                    className="text-slate-900 text-[13px] font-[700] hover:underline"
                  >
                    {t("admin.viewSellers")}
                  </Link>
                </div>
              </div>
            </div>

            {/* Orders Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 group-hover:bg-indigo-100 transition-colors duration-500"></div>
              <div className="relative z-10">
                <div className="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center text-indigo-600 mb-4">
                  <AiOutlineMoneyCollect size={26} />
                </div>
                <h4 className="text-slate-400 text-[14px] font-[600] uppercase tracking-wider">
                   {t("admin.platformOrders")}
                </h4>
                <h3 className="text-[32px] font-[900] text-slate-900 mt-1">
                  {adminOrders?.length || 0}
                </h3>
                <div className="mt-6">
                  <Link
                    to="/admin-orders"
                    className="text-indigo-600 text-[13px] font-[700] hover:underline"
                  >
                    {t("admin.monitorOrders")}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-[18px] font-[800] text-slate-900">
                {t("admin.activity")}
              </h3>
              <Link
                to="/admin-orders"
                className="text-indigo-600 text-[13px] font-[700] hover:underline"
              >
                {t("admin.reports")}
              </Link>
            </div>
            <div className="w-full min-h-[40vh] px-4">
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
      )}
    </>
  );
};

export default AdminDashboardMain;
