import React, { useEffect } from "react";
import { AiOutlineArrowRight, AiOutlineMoneyCollect } from "react-icons/ai";
import { Link } from "react-router-dom";
import { MdBorderClear } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { getAllProductsShop } from "../../redux/actions/product";
import { DataGrid } from "@material-ui/data-grid";
import { useLanguage } from "../../context/LanguageContext";

const DashboardHero = () => {
  const { t } = useLanguage();
  const dispatch = useDispatch();
  const { orders } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);
  const { products } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(getAllOrdersOfShop(seller._id));
    dispatch(getAllProductsShop(seller._id));
  }, [dispatch, seller._id]);

  const availableBalance = seller?.availableBalance.toFixed(2);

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
      field: " ",
      flex: 1,
      minWidth: 120,
      headerName: t("admin.table.action") || "Action",
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/order/${params.row.id}`}>
              <div className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-[#2d2fb4] hover:bg-indigo-50 transition-all cursor-pointer">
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
        itemsQty: item.cart.reduce((acc, item) => acc + item.qty, 0),
        total: item.totalPrice,
        status: item.status,
      });
    });

  return (
    <div className="w-full p-8 font-Poppins bg-[#f8fafc] min-h-screen">
      <div className="mb-8">
        <h2 className="text-[28px] font-[900] text-slate-900">
          {t('seller.dashboardOverview')}
        </h2>
        <p className="text-slate-400 text-[14px]">
          {t('seller.dashboardDesc')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Balance Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 group-hover:bg-indigo-100 transition-colors duration-500"></div>
          <div className="relative z-10">
            <div className="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center text-[#2d2fb4] mb-4">
              <AiOutlineMoneyCollect size={26} />
            </div>
            <h4 className="text-slate-400 text-[14px] font-[600] uppercase tracking-wider">
              {t('seller.accountBalance')}
            </h4>
            <h3 className="text-[32px] font-[900] text-slate-900 mt-1">
              ${availableBalance}
            </h3>
            <div className="flex items-center justify-between mt-6">
              <Link
                to="/dashboard-withdraw-money"
                className="text-[#2d2fb4] text-[13px] font-[700] hover:underline"
              >
                {t('seller.withdrawMoney')}
              </Link>
              <span className="text-[11px] text-slate-400 font-[500]">
                {t('seller.feeIncl')}
              </span>
            </div>
          </div>
        </div>

        {/* Orders Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 group-hover:bg-orange-100 transition-colors duration-500"></div>
          <div className="relative z-10">
            <div className="bg-orange-50 w-12 h-12 rounded-2xl flex items-center justify-center text-orange-500 mb-4">
              <MdBorderClear size={26} />
            </div>
            <h4 className="text-slate-400 text-[14px] font-[600] uppercase tracking-wider">
              {t('seller.allOrders')}
            </h4>
            <h3 className="text-[32px] font-[900] text-slate-900 mt-1">
              {orders?.length || 0}
            </h3>
            <div className="flex items-center justify-between mt-6">
              <Link
                to="/dashboard-orders"
                className="text-orange-500 text-[13px] font-[700] hover:underline"
              >
                {t('seller.viewHistory')}
              </Link>
            </div>
          </div>
        </div>

        {/* Products Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 group-hover:bg-green-100 transition-colors duration-500"></div>
          <div className="relative z-10">
            <div className="bg-green-50 w-12 h-12 rounded-2xl flex items-center justify-center text-green-500 mb-4">
              <AiOutlineMoneyCollect size={26} />
            </div>
            <h4 className="text-slate-400 text-[14px] font-[600] uppercase tracking-wider">
              {t('seller.totalProducts')}
            </h4>
            <h3 className="text-[32px] font-[900] text-slate-900 mt-1">
              {products?.length || 0}
            </h3>
            <div className="flex items-center justify-between mt-6">
              <Link
                to="/dashboard-products"
                className="text-green-500 text-[13px] font-[700] hover:underline"
              >
                {t('seller.manageStock')}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <h3 className="text-[18px] font-[800] text-slate-900">
            {t('seller.latestOrders')}
          </h3>
          <Link
            to="/dashboard-orders"
            className="text-[#2d2fb4] text-[13px] font-[700] hover:underline"
          >
            {t('seller.seeAll')}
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
  );
};

export default DashboardHero;
