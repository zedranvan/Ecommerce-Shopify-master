import React, { useEffect, useState } from "react";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById, updateProduct } from "../../redux/actions/product";
import { categoriesData } from "../../static/data";
import { toast } from "react-toastify";
import { backend_url } from "../../server";
import { getBackendProductImageUrl } from "../../utils/imageUtils";
import Loader from "../Layout/Loader";

const EditProduct = () => {
  const { id } = useParams();
  const { seller } = useSelector((state) => state.seller);
  const { editProduct, isLoading, success, error } = useSelector(
    (state) => state.products
  );
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [images, setImages] = useState([]);
  const [existingImageUrls, setExistingImageUrls] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");

  useEffect(() => {
    if (id) {
      dispatch(getProductById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (editProduct && editProduct._id === id) {
      setName(editProduct.name || "");
      setDescription(editProduct.description || "");
      setCategory(editProduct.category || "");
      setTags(editProduct.tags || "");
      setOriginalPrice(editProduct.originalPrice?.toString() ?? "");
      setDiscountPrice(editProduct.discountPrice?.toString() ?? "");
      setStock(editProduct.stock?.toString() ?? "");
      if (editProduct.images && editProduct.images.length > 0) {
        setExistingImageUrls(
          editProduct.images.map((img) =>
            typeof img === "string" && img.startsWith("http")
              ? img
              : getBackendProductImageUrl(backend_url, img)
          )
        );
      }
    }
  }, [editProduct, id]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
    if (success) {
      toast.success("Product updated successfully!");
      navigate("/dashboard");
      window.location.reload();
    }
  }, [error, success, navigate]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files]);
  };

  const removeNewImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newForm = new FormData();
    images.forEach((image) => newForm.append("images", image));
    newForm.append("name", name);
    newForm.append("description", description);
    newForm.append("category", category);
    newForm.append("tags", tags);
    newForm.append("originalPrice", originalPrice);
    newForm.append("discountPrice", discountPrice);
    newForm.append("stock", stock);
    newForm.append("shopId", seller._id);
    dispatch(updateProduct(id, newForm));
  };

  if (isLoading && !editProduct) {
    return <Loader />;
  }

  if (error && !editProduct) {
    return (
      <div className="w-full flex justify-center py-20">
        <div className="text-slate-600">
          Failed to load product.{" "}
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-indigo-600 font-[600]"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex justify-center py-10 px-4 md:px-0">
      <div className="w-full max-w-[800px] bg-white rounded-3xl border border-slate-100 p-8 shadow-sm font-Poppins">
        <div className="mb-8">
          <h2 className="text-[28px] font-[900] text-slate-900">
            Edit Product
          </h2>
          <p className="text-slate-400 text-[14px]">
            Update your product details and save changes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                Product Name <span className="text-indigo-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                placeholder="e.g. Premium Leather Jacket"
                required
              />
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                Description <span className="text-indigo-500">*</span>
              </label>
              <textarea
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 resize-none"
                placeholder="Describe your product..."
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                Category <span className="text-indigo-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-[45px] px-3 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 cursor-pointer"
                required
              >
                <option value="">Select Category</option>
                {categoriesData.map((i) => (
                  <option value={i.title} key={i.title}>
                    {i.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                Tags
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                placeholder="e.g. fashion, leather"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                Original Price
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  $
                </span>
                <input
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  className="w-full h-[45px] pl-8 pr-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                Discount Price <span className="text-indigo-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  $
                </span>
                <input
                  type="number"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  className="w-full h-[45px] pl-8 pr-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                Stock <span className="text-indigo-500">*</span>
              </label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                required
              />
            </div>
          </div>

          <div className="pt-4">
            <label className="block pb-3 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
              Product Images
            </label>
            <p className="text-slate-400 text-[12px] mb-2">
              Current images below. Upload new files to replace all images, or leave as is to keep current.
            </p>
            <div className="flex items-center flex-wrap gap-4 p-6 border-2 border-dashed border-slate-100 rounded-3xl bg-slate-50/50">
              {existingImageUrls.map((url, index) => (
                <div key={`existing-${index}`} className="relative">
                  <img
                    src={url}
                    alt="current"
                    className="h-[100px] w-[100px] object-cover rounded-2xl border border-slate-100 shadow-sm"
                  />
                  <span className="absolute bottom-1 left-1 text-[10px] bg-black/60 text-white px-1 rounded">
                    Current
                  </span>
                </div>
              ))}
              <input
                type="file"
                id="upload-edit"
                className="hidden"
                multiple
                accept=".jpg,.jpeg,.png,.gif,.webp"
                onChange={handleImageChange}
              />
              <label htmlFor="upload-edit" className="cursor-pointer group">
                <div className="w-[100px] h-[100px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 group-hover:border-indigo-500 group-hover:bg-indigo-50 rounded-2xl transition-all">
                  <AiOutlinePlusCircle
                    size={30}
                    className="text-slate-400 group-hover:text-indigo-600 transition-colors"
                  />
                  <span className="text-[10px] font-[700] text-slate-400 group-hover:text-indigo-600 mt-2 uppercase">
                    Add New
                  </span>
                </div>
              </label>
              {images.map((i, index) => (
                <div key={`new-${index}`} className="relative group">
                  <img
                    src={URL.createObjectURL(i)}
                    alt="new"
                    className="h-[100px] w-[100px] object-cover rounded-2xl border border-slate-100 shadow-sm"
                  />
                  <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="text-white text-[12px] font-[700]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 flex gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex-1 h-[55px] bg-slate-100 text-slate-700 font-[700] rounded-2xl hover:bg-slate-200 transition-all text-[16px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 h-[55px] bg-slate-900 text-white font-[800] rounded-2xl hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-100 active:scale-[0.98] transition-all text-[16px] disabled:opacity-70"
            >
              {isLoading ? "Saving..." : "Update Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;
