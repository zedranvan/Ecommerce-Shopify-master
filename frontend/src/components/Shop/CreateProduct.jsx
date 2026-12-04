import React, { useEffect, useState } from "react";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../../redux/actions/product";
import { categoriesData } from "../../static/data";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext";

const CreateProduct = () => {
  const { t } = useLanguage();
  const { seller } = useSelector((state) => state.seller);
  const { success, error } = useSelector((state) => state.products);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [images, setImages] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("");

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
    if (success) {
      toast.success("Product created successfully!");
      navigate("/dashboard");
      window.location.reload();
    }
  }, [dispatch, error, success, navigate]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages((prevImages) => [...prevImages, ...files]);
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
    dispatch(createProduct(newForm));
  };

  return (
    <div className="w-full h-full flex justify-center py-10 px-4 md:px-0">
      <div className="w-full max-w-[800px] bg-white rounded-3xl border border-slate-100 p-8 shadow-sm font-Poppins">
        <div className="mb-8">
          <h2 className="text-[28px] font-[900] text-slate-900">
            {t("seller.createProduct")}
          </h2>
          <p className="text-slate-400 text-[14px]">
            {t("seller.createProductDesc")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.productName")} <span className="text-indigo-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                placeholder={t("seller.productNamePlaceholder")}
                required
              />
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.description")} <span className="text-indigo-500">*</span>
              </label>
              <textarea
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 resize-none"
                placeholder={t("seller.descriptionPlaceholder")}
                required
              ></textarea>
            </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.category")} <span className="text-indigo-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-[45px] px-3 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 cursor-pointer"
                required
              >
                <option value="">{t("seller.selectCategory")}</option>
                {categoriesData.map((i) => (
                  <option value={i.title} key={i.title}>
                    {i.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.tags")}
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                placeholder={t("seller.tagsPlaceholder")}
              />
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.originalPrice")}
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
                {t("seller.discountPrice")} <span className="text-indigo-500">*</span>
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
                {t("seller.stock")} <span className="text-indigo-500">*</span>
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

          {/* Image Upload */}
          <div className="pt-4">
            <label className="block pb-3 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
              {t("seller.productImages")} <span className="text-indigo-500">*</span>
            </label>
            <div className="flex items-center flex-wrap gap-4 p-6 border-2 border-dashed border-slate-100 rounded-3xl bg-slate-50/50">
              <input
                type="file"
                id="upload"
                className="hidden"
                multiple
                accept=".jpg,.jpeg,.png,.gif,.webp"
                onChange={handleImageChange}
              />
              <label htmlFor="upload" className="cursor-pointer group">
                <div className="w-[100px] h-[100px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 group-hover:border-indigo-500 group-hover:bg-indigo-50 rounded-2xl transition-all">
                  <AiOutlinePlusCircle
                    size={30}
                    className="text-slate-400 group-hover:text-indigo-600 transition-colors"
                  />
                  <span className="text-[10px] font-[700] text-slate-400 group-hover:text-indigo-600 mt-2 uppercase">
                    {t("seller.upload")}
                  </span>
                </div>
              </label>

              {images.map((i, index) => (
                <div key={index} className="relative group">
                  <img
                    src={URL.createObjectURL(i)}
                    alt="preview"
                    className="h-[100px] w-[100px] object-cover rounded-2xl border border-slate-100 shadow-sm"
                  />
                  <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        setImages(images.filter((_, idx) => idx !== index))
                      }
                      className="text-white text-[12px] font-[700]"
                    >
                      {t("seller.remove")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              className="w-full h-[55px] bg-slate-900 text-white font-[800] rounded-2xl hover:bg-indigo-600 hover:shadow-2xl hover:shadow-indigo-100 active:scale-[0.98] transition-all text-[16px]"
            >
              {t("seller.publishProduct")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProduct;
