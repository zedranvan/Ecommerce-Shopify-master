import axios from "axios";
import React, { useEffect, useState } from "react";
import { server } from "../../server";
import { DataGrid } from "@material-ui/data-grid";
import { BsPencil } from "react-icons/bs";
import { RxCross1 } from "react-icons/rx";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext";

const AllWithdraw = () => {
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [withdrawData, setWithdrawData] = useState();
  const [withdrawStatus, setWithdrawStatus] = useState("Processing");
  const { t } = useLanguage();

  useEffect(() => {
    axios
      .get(`${server}/withdraw/get-all-withdraw-request`, {
        withCredentials: true,
      })
      .then((res) => {
        setData(res.data.withdraws);
      })
      .catch((error) => {
        console.log(error.response.data.message);
      });
  }, []);

  const handleSubmit = async () => {
    await axios
      .put(
        `${server}/withdraw/update-withdraw-request/${withdrawData.id}`,
        {
          sellerId: withdrawData.shopId,
        },
        { withCredentials: true },
      )
      .then((res) => {
        toast.success(t("admin.withdraw.success"));
        setData(res.data.withdraws);
        setOpen(false);
      });
  };

  const columns = [
    { field: "id", headerName: t("admin.withdraw.id"), minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: t("admin.table.name"),
      minWidth: 180,
      flex: 1.2,
      renderCell: (params) => (
        <div className="font-[600] text-slate-900">{params.row.name}</div>
      ),
    },
    {
      field: "amount",
      headerName: t("admin.withdraw.amount"),
      minWidth: 100,
      flex: 0.6,
      renderCell: (params) => (
        <div className="font-[700] text-indigo-600">${params.row.amount}</div>
      ),
    },
    {
      field: "status",
      headerName: t("admin.table.status"),
      minWidth: 120,
      flex: 0.6,
      renderCell: (params) => {
        const status = params.row.status;
        return (
          <div className="flex items-center h-full">
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-[800] border ${
                status === "Succeed"
                  ? "bg-green-50 text-green-700 border-green-100"
                  : "bg-orange-50 text-orange-700 border-orange-100"
              }`}
            >
              {status === "Succeed" ? t("admin.withdraw.succeed") : t("admin.withdraw.processing")}
            </span>
          </div>
        );
      },
    },
    {
      field: "createdAt",
      headerName: t("admin.withdraw.date"),
      minWidth: 130,
      flex: 0.6,
    },
    {
      field: " ",
      headerName: t("admin.table.action"),
      sortable: false,
      minWidth: 80,
      flex: 0.4,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            {params.row.status === "Processing" && (
              <div
                className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer"
                onClick={() => {
                  setWithdrawData(params.row);
                  setOpen(true);
                }}
              >
                <BsPencil size={18} />
              </div>
            )}
          </div>
        );
      },
    },
  ];

  const row = [];
  data &&
    data.forEach((item) => {
      row.push({
        id: item._id,
        shopId: item.seller._id,
        name: item.seller.name,
        amount: item.amount,
        status: item.status,
        createdAt: item.createdAt.slice(0, 10),
      });
    });

  return (
    <div className="w-full flex justify-center pt-8 font-Poppins">
      <div className="w-[97%]">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50">
            <h3 className="text-[20px] font-[800] text-slate-900">
              {t("admin.withdraw.title")}
            </h3>
            <p className="text-slate-400 text-[13px]">
              {t("admin.withdraw.desc")}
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

        {open && (
          <div className="fixed inset-0 z-[999] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-[450px] bg-white rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
              <div className="w-full flex justify-end">
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 hover:bg-slate-50 rounded-full text-slate-400 transition-colors"
                >
                  <RxCross1 size={20} />
                </button>
              </div>
              <div className="text-center mb-8">
                <h3 className="text-[22px] font-[800] text-slate-900 mb-2">
                  {t("admin.withdraw.updateTitle")}
                </h3>
                <p className="text-slate-500 text-[14px]">
                  {t("admin.withdraw.updateDesc", { name: withdrawData.name })}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block pb-2 text-[12px] font-[700] text-slate-500 uppercase tracking-wider">
                    {t("admin.withdraw.newStatus")}
                  </label>
                  <select
                    value={withdrawStatus}
                    onChange={(e) => setWithdrawStatus(e.target.value)}
                    className="w-full h-[50px] px-3 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 cursor-pointer"
                  >
                    <option value="Processing">{t("admin.withdraw.processing")}</option>
                    <option value="Succeed">{t("admin.withdraw.succeed")}</option>
                  </select>
                </div>

                <button
                  className="w-full h-[55px] bg-slate-900 text-white font-[800] rounded-2xl hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-100 transition-all mt-4"
                  onClick={handleSubmit}
                >
                  {t("admin.withdraw.confirm")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllWithdraw;
