import React, { useEffect, useState } from "react";
import { AiOutlinePlusCircle } from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { categoriesData } from "../../static/data";
import { toast } from "react-toastify";
import { createevent } from "../../redux/actions/event";
import { useLanguage } from "../../context/LanguageContext";

const CreateEvent = () => {
    const { t } = useLanguage();
    const { seller } = useSelector((state) => state.seller);
    const { success, error } = useSelector((state) => state.events);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [images, setImages] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [tags, setTags] = useState("");
    const [originalPrice, setOriginalPrice] = useState();
    const [discountPrice, setDiscountPrice] = useState();
    const [stock, setStock] = useState();
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);

    const handleStartDateChange = (e) => {
        const startDate = new Date(e.target.value);
        const minEndDate = new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000);
        setStartDate(startDate);
        setEndDate(null);
        document.getElementById("end-date").min = minEndDate.toISOString().slice(0, 10);


    }

    const handleEndDateChange = (e) => {
        const endDate = new Date(e.target.value);
        setEndDate(endDate);
    };

    const today = new Date().toISOString().slice(0, 10);

    const minEndDate = startDate ? new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10) : "";

    useEffect(() => {
        if (error) {
            toast.error(error);
        }
        if (success) {
            toast.success("Event created successfully!");
            navigate("/dashboard-events");
            window.location.reload();
        }
    }, [dispatch, error, success]);

    const handleImageChange = (e) => {
        e.preventDefault();

        let files = Array.from(e.target.files);
        setImages((prevImages) => [...prevImages, ...files]);
    };



    const handleSubmit = (e) => {
        e.preventDefault();

        const newForm = new FormData();

        images.forEach((image) => {
            newForm.append("images", image);
        });
        newForm.append("name", name);
        newForm.append("description", description);
        newForm.append("category", category);
        newForm.append("tags", tags);
        newForm.append("originalPrice", originalPrice);
        newForm.append("discountPrice", discountPrice);
        newForm.append("stock", stock);
        newForm.append("shopId", seller._id);
        newForm.append("start_Date", startDate.toISOString());
        newForm.append("Finish_Date", endDate.toISOString());
        dispatch(createevent(newForm));
    };

  return (
    <div className="w-full h-full flex justify-center py-10 px-4 md:px-0">
      <div className="w-full max-w-[800px] bg-white rounded-3xl border border-slate-100 p-8 shadow-sm font-Poppins">
        <div className="mb-8">
          <h2 className="text-[28px] font-[900] text-slate-900">
            {t("seller.createEvent")}
          </h2>
          <p className="text-slate-400 text-[14px]">
            {t("seller.createEventDesc")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.eventName")} <span className="text-indigo-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={name}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                onChange={(e) => setName(e.target.value)}
                placeholder={t("seller.eventNamePlaceholder")}
                required
              />
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.description")} <span className="text-indigo-500">*</span>
              </label>
              <textarea
                cols="30"
                required
                rows="5"
                type="text"
                name="description"
                value={description}
                className="w-full p-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 resize-none"
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("seller.eventDescriptionPlaceholder")}
              ></textarea>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.category")} <span className="text-indigo-500">*</span>
              </label>
              <select
                className="w-full h-[45px] px-3 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 cursor-pointer"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">{t("seller.selectCategory")}</option>
                {categoriesData &&
                  categoriesData.map((i) => (
                    <option value={i.title} key={i.title}>
                      {i.title}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">{t("seller.tags")}</label>
              <input
                type="text"
                name="tags"
                value={tags}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                onChange={(e) => setTags(e.target.value)}
                placeholder={t("seller.eventTagsPlaceholder")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">{t("seller.originalPrice")}</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                <input
                  type="number"
                  name="originalPrice"
                  value={originalPrice}
                  className="w-full h-[45px] pl-8 pr-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  onChange={(e) => setOriginalPrice(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.discountPrice")} <span className="text-indigo-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                <input
                  type="number"
                  name="discountPrice"
                  value={discountPrice}
                  className="w-full h-[45px] pl-8 pr-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                  onChange={(e) => setDiscountPrice(e.target.value)}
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
                name="stock"
                value={stock}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900"
                onChange={(e) => setStock(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.startDate")} <span className="text-indigo-500">*</span>
              </label>
              <input
                type="date"
                name="startDate"
                id="start-date"
                value={startDate ? startDate.toISOString().slice(0, 10) : ""}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 cursor-pointer"
                onChange={handleStartDateChange}
                min={today}
                required
              />
            </div>

            <div>
              <label className="block pb-2 text-[13px] font-[700] text-slate-500 uppercase tracking-wider">
                {t("seller.endDate")} <span className="text-indigo-500">*</span>
              </label>
              <input
                type="date"
                name="endDate"
                id="end-date"
                value={endDate ? endDate.toISOString().slice(0, 10) : ""}
                className="w-full h-[45px] px-4 rounded-xl bg-slate-50 border border-slate-100 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 cursor-pointer"
                onChange={handleEndDateChange}
                min={minEndDate}
                required
              />
            </div>
          </div>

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
                required={images.length === 0}
              />
              <label htmlFor="upload" className="cursor-pointer group">
                <div className="w-[100px] h-[100px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 group-hover:border-indigo-500 group-hover:bg-indigo-50 rounded-2xl transition-all">
                  <AiOutlinePlusCircle size={30} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  <span className="text-[10px] font-[700] text-slate-400 group-hover:text-indigo-600 mt-2 uppercase">{t("seller.upload")}</span>
                </div>
              </label>

              {images &&
                images.map((i, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(i)}
                      alt="preview"
                      className="h-[100px] w-[100px] object-cover rounded-2xl border border-slate-100 shadow-sm"
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setImages(images.filter((_, idx) => idx !== index))}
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
              {t("seller.publishEvent")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;