import React, { useState } from "react";
import { RxCross1 } from "react-icons/rx";
import { Link } from "react-router-dom";
import { IoBagHandleOutline } from "react-icons/io5";
import { HiOutlineMinus, HiPlus } from "react-icons/hi";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { backend_url } from "../../server";
import { getBackendProductImageUrl } from "../../utils/imageUtils";
import { addTocart, removeFromCart } from "../../redux/actions/cart";
import { useLanguage } from "../../context/LanguageContext";

const Cart = ({ setOpenCart }) => {
  const { t } = useLanguage();
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const removeFromCartHandler = (data) => {
    if (!window.confirm(t("cart.removeConfirm"))) return;
    dispatch(removeFromCart(data));
    toast.success(t("cart.removedToast"));
  };

  const totalPrice = cart
    .reduce((acc, item) => acc + item.qty * item.discountPrice, 0)
    .toFixed(2);

  const quantityChangeHandler = (data) => {
    dispatch(addTocart(data));
  };

  return (
    <div className="fixed top-0 left-0 w-full bg-[#0000004d] backdrop-blur-sm h-screen z-[100] animate-in fade-in duration-300">
      <div className="fixed top-0 right-0 h-full w-[85%] 800px:w-[350px] 1100px:w-[400px] bg-white flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-500 ease-out">
        {cart && cart.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8">
            <div className="flex w-full justify-end absolute top-6 right-6">
              <div
                className="bg-slate-100 p-2 rounded-full cursor-pointer hover:bg-slate-200 transition-colors"
                onClick={() => setOpenCart(false)}
              >
                <RxCross1 size={20} className="text-slate-600" />
              </div>
            </div>
            <div className="bg-slate-50 p-6 rounded-full mb-6">
              <IoBagHandleOutline size={60} className="text-slate-300" />
            </div>
            <h5 className="text-[20px] font-[700] text-slate-800 mb-2 font-Poppins">
              {t("cart.emptyTitle")}
            </h5>
            <p className="text-slate-400 text-center text-[14px]">
              {t("cart.emptyHint")}
            </p>
            <button
              className="mt-8 bg-[#2d2fb4] text-white px-8 py-3 rounded-xl font-[600] hover:bg-[#2527a0] transition-all shadow-lg shadow-indigo-100"
              onClick={() => setOpenCart(false)}
            >
              {t("cart.startShopping")}
            </button>
          </div>
        ) : (
          <>
            <div className="flex-grow overflow-y-auto scrollbar-none">
              <div className="flex items-center justify-between p-6 border-b border-slate-50 sticky top-0 bg-white/80 backdrop-blur-md z-10">
                <div className="flex items-center gap-2">
                  <div className="bg-indigo-50 p-2 rounded-lg">
                    <IoBagHandleOutline size={22} className="text-[#2d2fb4]" />
                  </div>
                  <h5 className="text-[18px] font-[800] text-slate-900 font-Poppins">
                    {t("cart.title", { count: cart.length })}
                  </h5>
                </div>
                <div
                  className="bg-slate-100 p-2 rounded-full cursor-pointer hover:bg-slate-200 transition-colors"
                  onClick={() => setOpenCart(false)}
                >
                  <RxCross1 size={18} className="text-slate-600" />
                </div>
              </div>

              <div className="p-4 space-y-4 pt-6">
                {cart &&
                  cart.map((i, index) => (
                    <CartSingle
                      data={i}
                      key={index}
                      quantityChangeHandler={quantityChangeHandler}
                      removeFromCartHandler={removeFromCartHandler}
                      stockLimitedMessage={t("cart.stockLimited")}
                    />
                  ))}
              </div>
            </div>

            <div className="p-6 bg-slate-50/50 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-[600]">{t("cart.subtotal")}</span>
                <span className="text-slate-900 font-[800] text-[20px] font-Poppins">
                  ${totalPrice}
                </span>
              </div>
              <p className="text-[12px] text-slate-400 text-center">
                {t("cart.taxesHint")}
              </p>
              <Link to="/checkout" className="block w-full">
                <div className="h-[54px] flex items-center justify-center w-full bg-[#2d2fb4] text-white rounded-xl font-[700] text-[16px] hover:bg-[#2527a0] transition-all shadow-lg shadow-indigo-100 active:scale-95">
                  {t("cart.checkoutNow")}
                </div>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const CartSingle = ({
  data,
  quantityChangeHandler,
  removeFromCartHandler,
  stockLimitedMessage,
}) => {
  const [value, setValue] = useState(data.qty);
  const totalPrice = (data.discountPrice * value).toFixed(2);

  const increment = (data) => {
    if (data.stock <= value) {
      toast.error(stockLimitedMessage);
    } else {
      const newValue = value + 1;
      setValue(newValue);
      const updateCartData = { ...data, qty: newValue };
      quantityChangeHandler(updateCartData);
    }
  };

  const decrement = (data) => {
    if (value > 1) {
      const newValue = value - 1;
      setValue(newValue);
      const updateCartData = { ...data, qty: newValue };
      quantityChangeHandler(updateCartData);
    }
  };

  return (
    <div className="group relative bg-white border border-slate-100 p-3 rounded-2xl flex items-center gap-4 hover:shadow-md hover:border-indigo-100 transition-all duration-300">
      <div className="flex flex-col items-center bg-slate-50 rounded-xl px-1 py-2 border border-slate-100">
        <button
          className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded-lg shadow-sm hover:text-[#2d2fb4] hover:border-[#2d2fb4] transition-all"
          onClick={() => increment(data)}
        >
          <HiPlus size={14} />
        </button>
        <span className="font-[800] text-slate-900 text-[14px] py-2 font-Poppins leading-none">
          {value}
        </span>
        <button
          className={`w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded-lg shadow-sm transition-all ${
            value === 1
              ? "opacity-50 cursor-not-allowed"
              : "hover:text-red-500 hover:border-red-500"
          }`}
          onClick={() => decrement(data)}
          disabled={value === 1}
        >
          <HiOutlineMinus size={14} />
        </button>
      </div>

      <div className="w-20 h-20 bg-white rounded-xl border border-slate-50 flex-shrink-0 flex items-center justify-center p-1 overflow-hidden">
        <img
          src={getBackendProductImageUrl(backend_url, data?.images?.[0])}
          onError={(e) => {
            e.target.src = "/default-product.svg";
          }}
          className="w-full h-full object-contain"
          alt="product"
        />
      </div>

      <div className="flex-grow min-w-0">
        <h3 className="text-[14px] font-[700] text-slate-900 leading-tight mb-1 truncate group-hover:text-[#2d2fb4] transition-colors font-Poppins">
          {data.name}
        </h3>
        <p className="text-[12px] text-slate-400 font-[500] mb-2">
          ${data.discountPrice} x {value}
        </p>
        <h4 className="text-[16px] font-[800] text-[#2d2fb4] font-Poppins">
          ${totalPrice}
        </h4>
      </div>

      <div
        className="absolute -top-2 -right-2 bg-white border border-slate-100 text-slate-400 p-1.5 rounded-full shadow-sm opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer transform scale-75 group-hover:scale-100 z-10"
        onClick={() => removeFromCartHandler(data)}
      >
        <RxCross1 size={14} />
      </div>
    </div>
  );
};

export default Cart;
