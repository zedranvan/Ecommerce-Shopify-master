import { DataGrid } from "@material-ui/data-grid";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { AiOutlineEye } from "react-icons/ai";
import { Link } from "react-router-dom";
import { server } from "../../server";

const AllEvents = () => {
  const [events, setEvents] = useState([]);
  useEffect(() => {
    axios
      .get(`${server}/event/admin-all-events`, { withCredentials: true })
      .then((res) => {
        setEvents(res.data.events);
      });
  }, []);

  const columns = [
    { field: "id", headerName: "Event ID", minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: "Event Name",
      minWidth: 180,
      flex: 1.4,
      renderCell: (params) => (
        <div className="font-[600] text-slate-900">{params.row.name}</div>
      ),
    },
    {
      field: "price",
      headerName: "Price",
      minWidth: 100,
      flex: 0.6,
      renderCell: (params) => (
        <div className="font-[700] text-indigo-600">${params.row.price}</div>
      ),
    },
    {
      field: "Stock",
      headerName: "Stock",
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
      headerName: "Sold Out",
      type: "number",
      minWidth: 130,
      flex: 0.6,
    },
    {
      field: "Preview",
      flex: 0.8,
      minWidth: 100,
      headerName: "View",
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/product/${params.id}?isEvent=true`}>
              <div className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer">
                <AiOutlineEye size={18} />
              </div>
            </Link>
          </div>
        );
      },
    },
  ];

  const row = [];
  events &&
    events.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        price: item.discountPrice,
        Stock: item.stock,
        sold: item.sold_out,
      });
    });

  return (
    <div className="w-full mx-8 pt-1 mt-10 font-Poppins">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h3 className="text-[20px] font-[800] text-slate-900">
            Platform Events
          </h3>
          <p className="text-slate-400 text-[13px]">
            Manage and monitor promotional events across all shops.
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

export default AllEvents;
