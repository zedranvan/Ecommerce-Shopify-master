import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { server } from "../../server";
import { AiOutlineShopping, AiOutlineDollarCircle } from "react-icons/ai";

const ShopAnalytics = () => {
  const { seller } = useSelector((state) => state.seller);
  const [period, setPeriod] = useState("day");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    data: [],
    totalOrders: 0,
    totalRevenue: 0,
    period: "day",
  });

  useEffect(() => {
    if (!seller?._id) return;
    setLoading(true);
    axios
      .get(
        `${server}/order/shop-sales-stats/${seller._id}?period=${period}`,
        { withCredentials: true }
      )
      .then((res) => {
        setStats({
          data: res.data.data || [],
          totalOrders: res.data.totalOrders || 0,
          totalRevenue: res.data.totalRevenue || 0,
          period: res.data.period || period,
        });
      })
      .catch(() => {
        setStats({ data: [], totalOrders: 0, totalRevenue: 0, period });
      })
      .finally(() => setLoading(false));
  }, [seller?._id, period]);

  const periodLabel =
    period === "day"
      ? "Last 30 days"
      : period === "month"
        ? "Last 12 months"
        : "Last 10 years";
  const periodSum = stats.data.reduce(
    (acc, d) => ({ count: acc.count + d.count, amount: acc.amount + d.totalAmount }),
    { count: 0, amount: 0 }
  );
  const maxAmount =
    stats.data.length > 0
      ? Math.max(...stats.data.map((d) => d.totalAmount), 1)
      : 1;

  const formatLabel = (label) => {
    if (period === "month" && label) {
      const [y, m] = label.split("-");
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return `${months[parseInt(m, 10) - 1]} ${y}`;
    }
    return label;
  };

  return (
    <div className="w-full p-6 800px:p-8">
      <div className="mb-8">
        <h1 className="text-[24px] font-[800] text-slate-900">Sales Analytics</h1>
        <p className="text-slate-500 text-[14px] mt-1">
          Daily, monthly, and yearly sales overview.
        </p>
      </div>

      {/* Summary cards (all time) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-indigo-50 flex items-center justify-center">
            <AiOutlineShopping className="text-indigo-600" size={28} />
          </div>
          <div>
            <p className="text-slate-500 text-[13px] font-[700] uppercase tracking-wider">
              Total Orders
            </p>
            <p className="text-slate-900 text-[24px] font-[800] mt-0.5">
              {loading ? "…" : stats.totalOrders}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center">
            <AiOutlineDollarCircle className="text-emerald-600" size={28} />
          </div>
          <div>
            <p className="text-slate-500 text-[13px] font-[700] uppercase tracking-wider">
              Total Revenue
            </p>
            <p className="text-slate-900 text-[24px] font-[800] mt-0.5">
              {loading ? "…" : `$${stats.totalRevenue.toFixed(2)}`}
            </p>
          </div>
        </div>
      </div>

      {/* Period tabs */}
      <div className="flex gap-2 mb-6">
        {["day", "month", "year"].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`px-4 py-2.5 rounded-xl text-[14px] font-[700] transition-all ${
              period === p
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {p === "day" ? "Daily" : p === "month" ? "Monthly" : "Yearly"}
          </button>
        ))}
      </div>

      {/* Period summary */}
      <div className="mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <p className="text-slate-600 text-[14px] font-[700] mb-2">{periodLabel}</p>
        <p className="text-slate-900 text-[18px] font-[800]">
          {periodSum.count} orders · ${periodSum.amount.toFixed(2)} revenue
        </p>
      </div>

      {/* Bar chart */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-[16px] font-[800] text-slate-900 mb-6">
          Sales by {period === "day" ? "day" : period === "month" ? "month" : "year"}
        </h3>
        {loading ? (
          <div className="h-[280px] flex items-center justify-center text-slate-400">
            Loading…
          </div>
        ) : stats.data.length === 0 ? (
          <div className="h-[280px] flex items-center justify-center text-slate-400 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            No sales data in this period.
          </div>
        ) : (
          <div className="flex items-end gap-1 800px:gap-2 h-[260px] overflow-x-auto pb-8">
            {stats.data.map((d, i) => (
              <div
                key={d.label}
                className="flex flex-col items-center flex-shrink-0 min-w-[32px] 800px:min-w-[40px]"
              >
                <div
                  className="w-full bg-indigo-500 hover:bg-indigo-600 rounded-t-lg transition-all relative group"
                  style={{
                    height: `${Math.max(8, (d.totalAmount / maxAmount) * 200)}px`,
                  }}
                  title={`${d.count} orders · $${d.totalAmount.toFixed(2)}`}
                >
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-slate-800 text-white text-[11px] font-[600] px-2 py-1 rounded whitespace-nowrap z-10 transition-opacity">
                    ${d.totalAmount.toFixed(2)} ({d.count})
                  </span>
                </div>
                <span className="text-[10px] 800px:text-[11px] font-[600] text-slate-500 mt-2 truncate max-w-full text-center">
                  {formatLabel(d.label)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopAnalytics;
