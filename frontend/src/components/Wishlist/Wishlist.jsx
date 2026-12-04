import React from "react";
import { RxCross1 } from "react-icons/rx";
import { BsCartPlus } from "react-icons/bs";
import { AiOutlineHeart } from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { removeFromWishlist } from "../../redux/actions/wishlist";
import { addTocart } from "../../redux/actions/cart";
import { backend_url } from "../../server";
import { getBackendProductImageUrl } from "../../utils/imageUtils";
import { useLanguage } from "../../context/LanguageContext";

const Wishlist = ({ setOpenWishlist }) => {
  const { t } = useLanguage();
  const { wishlist } = useSelector((state) => state.wishlist);
  const dispatch = useDispatch();

  const removeFromWishlistHandler = (data) => {
    dispatch(removeFromWishlist(data));
  };

  const addToCartHandler = (data) => {
    const newData = { ...data, qty: 1 };
    dispatch(addTocart(newData));
    setOpenWishlist(false);
  };

  return (
    <div className="fixed top-0 left-0 w-full bg-[#0000004d] backdrop-blur-sm h-screen z-[100] animate-in fade-in duration-300">
      <div className="fixed top-0 right-0 h-full w-[85%] 800px:w-[350px] 1100px:w-[400px] bg-white flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-500 ease-out">
        {wishlist && wishlist.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8">
            <div className="flex w-full justify-end absolute top-6 right-6">
              <div
                className="bg-slate-100 p-2 rounded-full cursor-pointer hover:bg-slate-200 transition-colors"
                onClick={() => setOpenWishlist(false)}
              >
                <RxCross1 size={20} className="text-slate-600" />
              </div>
            </div>
            <div className="bg-slate-50 p-6 rounded-full mb-6 text-[#2d2fb4]">
              <AiOutlineHeart size={60} className="opacity-20" />
            </div>
            <h5 className="text-[20px] font-[700] text-slate-800 mb-2 font-Poppins">
              {t("wishlist.emptyTitle")}
            </h5>
            <p className="text-slate-400 text-center text-[14px]">
              {t("wishlist.emptyHint")}
            </p>
            <button
              className="mt-8 bg-[#2d2fb4] text-white px-8 py-3 rounded-xl font-[600] hover:bg-[#2527a0] transition-all shadow-lg shadow-indigo-100"
              onClick={() => setOpenWishlist(false)}
            >
              {t("wishlist.explore")}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-grow overflow-y-auto scrollbar-none">
              <div className="flex items-center justify-between p-6 border-b border-slate-50 sticky top-0 bg-white/80 backdrop-blur-md z-10">
                <div className="flex items-center gap-2">
                  <div className="bg-red-50 p-2 rounded-lg">
                    <AiOutlineHeart size={22} className="text-[#e11d48]" />
                  </div>
                  <h5 className="text-[18px] font-[800] text-slate-900 font-Poppins">
                    {t("wishlist.title", { count: wishlist.length })}
                  </h5>
                </div>
                <div
                  className="bg-slate-100 p-2 rounded-full cursor-pointer hover:bg-slate-200 transition-colors"
                  onClick={() => setOpenWishlist(false)}
                >
                  <RxCross1 size={18} className="text-slate-600" />
                </div>
              </div>

              <div className="p-4 space-y-4 pt-6">
                {wishlist &&
                  wishlist.map((i, index) => (
                    <CartSingle
                      data={i}
                      key={index}
                      removeFromWishlistHandler={removeFromWishlistHandler}
                      addToCartHandler={addToCartHandler}
                      addToCartLabel={t("wishlist.addToCart")}
                    />
                  ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const CartSingle = ({
  data,
  removeFromWishlistHandler,
  addToCartHandler,
  addToCartLabel,
}) => {
  return (
    <div className="group relative bg-white border border-slate-100 p-3 rounded-2xl flex items-center gap-4 hover:shadow-md hover:border-indigo-100 transition-all duration-300">
      <div className="w-20 h-20 bg-white rounded-xl border border-slate-50 flex-shrink-0 flex items-center justify-center p-1 overflow-hidden">
        <img
          src={getBackendProductImageUrl(backend_url, data?.images?.[0])}
          onError={(e) => {
            e.target.src = "/default-product.svg";
          }}
          className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-500"
          alt="product"
        />
      </div>

      <div className="flex-grow min-w-0">
        <h3 className="text-[14px] font-[700] text-slate-900 leading-tight mb-1 truncate group-hover:text-[#2d2fb4] transition-colors font-Poppins">
          {data.name}
        </h3>
        <h4 className="text-[16px] font-[800] text-[#2d2fb4] font-Poppins">
          ${data.discountPrice}
        </h4>
        <div
          className="mt-2 flex items-center justify-center w-max bg-slate-100 px-3 py-1.5 rounded-lg gap-2 text-[#2d2fb4] hover:bg-[#2d2fb4] hover:text-white transition-all cursor-pointer active:scale-95 group/btn"
          onClick={() => addToCartHandler(data)}
        >
          <BsCartPlus size={16} />
          <span className="text-[12px] font-[700]">{addToCartLabel}</span>
        </div>
      </div>

      <div
        className="absolute top-3 right-3 text-slate-300 hover:text-red-500 transition-colors cursor-pointer"
        onClick={() => removeFromWishlistHandler(data)}
      >
        <RxCross1 size={14} />
      </div>
    </div>
  );
};

export default Wishlist;
