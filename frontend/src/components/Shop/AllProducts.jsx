import { DataGrid } from "@material-ui/data-grid";
import React, { useEffect, useState } from "react";
import { AiOutlineDelete, AiOutlineEdit, AiOutlineEye } from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getAllProductsShop } from "../../redux/actions/product";
import { deleteProduct } from "../../redux/actions/product";
import Loader from "../Layout/Loader";
import { toast } from "react-toastify";

const AllProducts = () => {
  const { products, isLoading } = useSelector((state) => state.products);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    dispatch(getAllProductsShop(seller._id));
  }, [dispatch, seller._id]);

  const handleDelete = (id) => {
    dispatch(deleteProduct(id))
      .then(() => {
        toast.success("Deleted successfully");
        setDeleteConfirmId(null);
      })
      .catch(() => {
        setDeleteConfirmId(null);
        toast.error("Delete failed. Please try again.");
      });
  };

  const columns = [
    { field: "id", headerName: "Product ID", minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: "Product Name",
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
      headerName: "Sold",
      type: "number",
      minWidth: 100,
      flex: 0.6,
    },
    {
      field: "Preview",
      flex: 0.8,
      minWidth: 100,
      headerName: "Preview",
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/product/${params.id}`}>
              <div className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all cursor-pointer">
                <AiOutlineEye size={18} />
              </div>
            </Link>
          </div>
        );
      },
    },
    {
      field: "Edit",
      flex: 0.8,
      minWidth: 100,
      headerName: "Edit",
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <Link to={`/dashboard-edit-product/${params.id}`}>
              <div
                className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                title="Edit product"
              >
                <AiOutlineEdit size={18} />
              </div>
            </Link>
          </div>
        );
      },
    },
    {
      field: "Delete",
      flex: 0.8,
      minWidth: 120,
      headerName: "Delete",
      sortable: false,
      renderCell: (params) => {
        return (
          <div className="flex items-center h-full">
            <div
              className="p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
              onClick={() => setDeleteConfirmId(params.id)}
            >
              <AiOutlineDelete size={18} />
            </div>
          </div>
        );
      },
    },
  ];

  const row = [];
  products &&
    products.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        price: item.discountPrice,
        Stock: item.stock,
        sold: item.sold_out,
      });
    });

  return (
    <>
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[999] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-[400px] w-full p-8 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[20px] font-[900] text-slate-900">
                Confirm Deletion?
              </h3>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <RxCross1 size={20} />
              </button>
            </div>
            <p className="text-slate-500 text-[14px] mb-8">
              This action cannot be undone. Are you sure you want to permanently
              delete this product?
            </p>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 h-[50px] rounded-xl border-2 border-slate-100 text-slate-600 font-[700] hover:bg-slate-50 transition-all active:scale-95"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 h-[50px] rounded-xl bg-red-500 text-white font-[700] hover:bg-red-600 shadow-lg shadow-red-100 transition-all active:scale-95"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <Loader />
      ) : (
        <div className="w-full mx-8 pt-1 mt-10">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden font-Poppins">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-[20px] font-[900] text-slate-900 leading-tight">
                  Inventory Management
                </h3>
                <p className="text-slate-400 text-[13px] mt-1">
                  Track and manage your shop's items, pricing, and stock levels.
                </p>
              </div>
              <Link to="/dashboard-create-product">
                <div className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[14px] font-[700] hover:bg-slate-900 hover:shadow-lg transition-all active:scale-95 flex items-center gap-2">
                  <span className="text-[18px]">+</span> Add Product
                </div>
              </Link>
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
        </div>
      )}
    </>
  );
};

export default AllProducts;
