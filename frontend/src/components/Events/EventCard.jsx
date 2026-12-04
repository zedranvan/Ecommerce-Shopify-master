import React from "react";
import { backend_url } from "../../server";
import { getBackendProductImageUrl } from "../../utils/imageUtils";
import CountDown from "./CountDown";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addTocart } from "../../redux/actions/cart";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext";

const EventCard = ({ active, data }) => {
  const { t } = useLanguage();
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const addToCartHandler = (data) => {
    const isItemExists = cart && cart.find((i) => i._id === data._id);
    if (isItemExists) {
      toast.error(t("events.alreadyInCart"));
    } else {
      if (data.stock < 1) {
        toast.error(t("cart.stockLimited"));
      } else {
        const cartData = { ...data, qty: 1 };
        dispatch(addTocart(cartData));
        toast.success(t("events.addedToCart"));
      }
    }
  };

  const imageUrl =
    data.images?.[0] &&
    typeof data.images[0] === "string" &&
    data.images[0].startsWith("http")
      ? data.images[0]
      : getBackendProductImageUrl(backend_url, data.images?.[0]);

  return (
    <div
      className={`w-full bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-2xl transition-all duration-500 overflow-hidden ${
        active ? "unset" : "mb-12"
      } lg:flex items-stretch group`}
    >
      {/* Left Side: Product Image with Badge - fixed min-height to prevent CLS */}
      <div className="w-full lg:w-[45%] relative bg-slate-50/50 flex items-center justify-center p-8 group-hover:bg-slate-50 transition-colors duration-500 min-h-[280px] lg:min-h-[400px]">
        <div className="absolute top-6 left-6 z-10">
          <span className="bg-[#e11d48] text-white text-[12px] font-[800] px-4 py-2 rounded-full uppercase tracking-widest shadow-lg animate-pulse">
            {t("events.flashSale")}
          </span>
        </div>
        <img
          src={imageUrl}
          onError={(e) => {
            e.target.src =
              "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80";
          }}
          width={400}
          height={400}
          loading="lazy"
          decoding="async"
          alt=""
          className="max-h-[400px] w-full object-contain transition-transform duration-700 group-hover:scale-105"
        />
      </div>

      {/* Right Side: Product Details */}
      <div className="w-full lg:w-[55%] flex flex-col p-8 800px:p-12">
        <div className="flex-grow">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-slate-100 text-[#2d2fb4] text-[11px] font-[800] px-3 py-1 rounded-full uppercase tracking-wider">
              {data.category}
            </span>
            <span className="text-[#16a34a] text-[14px] font-[700] flex items-center gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              {t("events.liveNow")}
            </span>
          </div>

          <h2 className="text-[28px] 800px:text-[34px] font-[900] text-slate-900 leading-[1.2] mb-4 group-hover:text-[#2d2fb4] transition-colors">
            {data.name}
          </h2>
          <p className="text-slate-500 text-[16px] leading-[1.7] mb-8 line-clamp-3 800px:line-clamp-none">
            {data.description}
          </p>

          <div className="flex items-center justify-between mb-8 pb-8 border-b border-slate-100">
            <div className="flex items-baseline gap-4">
              <h5 className="text-[32px] font-[900] text-[#111827]">
                ${data.discountPrice}
              </h5>
              <h5 className="text-[18px] font-[600] text-slate-400 line-through">
                ${data.originalPrice}
              </h5>
              <span className="bg-[#f0fdf4] text-[#16a34a] text-[14px] font-[800] px-3 py-1 rounded-lg">
                {t("events.saveAmount", {
                  amount: (data.originalPrice - data.discountPrice).toFixed(0),
                })}
              </span>
            </div>
            <div className="hidden 800px:block">
              <span className="text-slate-400 text-[14px] font-[600] block text-right">
                {t("events.soldLabel")}
              </span>
              <span className="text-slate-900 text-[18px] font-[800]">
                {t("events.soldCount", { count: data.sold_out || 0 })}
              </span>
            </div>
          </div>

          <div className="mb-10">
            <h5 className="text-slate-400 text-[12px] font-[700] uppercase tracking-widest mb-4">
              Ends In:
            </h5>
            <CountDown data={data} />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-4 mt-auto">
          <Link to={`/product/${data._id}?isEvent=true`} className="flex-grow">
            <div className="w-full h-[54px] bg-[#111827] text-white flex items-center justify-center rounded-xl font-[700] text-[16px] hover:bg-slate-800 transition-all shadow-lg active:scale-95">
              {t("events.viewDetails")}
            </div>
          </Link>
          <div
            className="flex-grow h-[54px] bg-[#2d2fb4] text-white flex items-center justify-center rounded-xl font-[700] text-[16px] hover:bg-[#2527a0] transition-all shadow-lg shadow-indigo-200 cursor-pointer active:scale-95 gap-2"
            onClick={() => addToCartHandler(data)}
          >
            {t("events.addToCart")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
