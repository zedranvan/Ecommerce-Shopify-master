import React, { useEffect, useState } from "react";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { RxCross1 } from "react-icons/rx";
import { Link } from "react-router-dom";
import { backend_url } from "../../../server";
import {
  getBackendImageUrl,
  getBackendProductImageUrl,
} from "../../../utils/imageUtils";
import styles from "../../../styles/styles";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addTocart } from "../../../redux/actions/cart";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../../redux/actions/wishlist";

const ProductDetailsCard = ({ setOpen, data }) => {
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const dispatch = useDispatch();
  const [count, setCount] = useState(1);
  const [click, setClick] = useState(false);

  const handleMessageSubmit = () => {};

  const decrementCount = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };
  const incrementCount = () => {
    setCount(count + 1);
  };

  const addToCartHandler = (id) => {
    const isItemExists = cart && cart.find((i) => (i._id ?? i.id) === id);

    if (isItemExists) {
      toast.error("Item already in cart!");
    } else {
      if (data.stock < count) {
        toast.error("Product stock limited!");
      } else {
        const cartData = { ...data, qty: count };
        dispatch(addTocart(cartData));
        toast.success("Item added to cart successfully!");
      }
    }
  };

  useEffect(() => {
    const productId = data?._id ?? data?.id;
    if (wishlist && wishlist.find((i) => (i._id ?? i.id) === productId)) {
      setClick(true);
    } else {
      setClick(false);
    }
  }, [wishlist, data]);

  const removeFromWishlistHandler = (data) => {
    setClick(!click);
    dispatch(removeFromWishlist(data));
  };

  const addToWishlistHandler = (data) => {
    setClick(!click);
    dispatch(addToWishlist(data));
  };

  const rawImage = data.images?.[0] ?? data.image_Url?.[0]?.url;
  const imageUrl = getBackendProductImageUrl(backend_url, rawImage);

  const originalPrice = data.originalPrice ?? data.price;
  const discountPrice = data.discountPrice ?? data.discount_price;

  return (
    <div className="bg-[#fff]">
      {data ? (
        <div className="fixed w-full h-screen top-0 left-0 bg-[#0000004d] backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full 800px:w-[70%] 800px:max-w-[1000px] h-[90vh] 800px:h-auto max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl relative p-6 800px:p-10 animate-in fade-in zoom-in duration-300">
            {/* Close Button */}
            <div
              className="absolute right-5 top-5 z-50 bg-slate-100 hover:bg-slate-200 p-2 rounded-full cursor-pointer transition-colors"
              onClick={() => setOpen(false)}
            >
              <RxCross1 size={20} className="text-slate-600" />
            </div>

            <div className="block w-full 800px:flex gap-12">
              {/* Left Side: Image and Shop Info */}
              <div className="w-full 800px:w-[50%] flex flex-col">
                <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 mb-6 flex items-center justify-center min-h-[300px]">
                  <img
                    src={imageUrl}
                    onError={(e) => {
                      e.target.src = "/default-product.svg";
                    }}
                    width={350}
                    height={350}
                    alt=""
                    className="max-h-[350px] w-full object-contain"
                  />
                </div>

                <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <Link
                    to={`/shop/preview/${data.shop._id}`}
                    className="flex items-center gap-3"
                  >
                    <img
                      src={getBackendImageUrl(backend_url, data?.shop?.avatar)}
                      onError={(e) => {
                        e.target.src = "/default-avatar.svg";
                      }}
                      width={48}
                      height={48}
                      alt=""
                      className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
                    />
                    <div>
                      <h3 className="text-slate-900 font-[800] text-[16px] leading-tight">
                        {data.shop.name}
                      </h3>
                      <h5 className="text-[13px] text-slate-500 font-[600]">
                        (4.5/5) Ratings
                      </h5>
                    </div>
                  </Link>
                  <div
                    className="bg-white border border-slate-200 hover:border-[#2d2fb4] text-slate-700 hover:text-[#2d2fb4] font-[700] p-2 rounded-xl transition-all shadow-sm cursor-pointer"
                    onClick={handleMessageSubmit}
                    title="Send Message"
                  >
                    <AiOutlineMessage size={22} />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <span className="text-[#16a34a] font-[700] text-[15px] bg-[#f0fdf4] px-2 py-0.5 rounded">
                    {data?.sold_out ?? data?.total_sell ?? 0} Sold
                  </span>
                </div>
              </div>

              {/* Right Side: Details */}
              <div className="w-full 800px:w-[50%] pt-8 800px:pt-0">
                <span className="bg-slate-100 text-[#2d2fb4] text-[12px] font-[700] px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  {data.category}
                </span>

                <h1 className="text-[24px] 800px:text-[28px] font-[800] text-slate-900 leading-tight mb-4">
                  {data.name}
                </h1>

                <p className="text-slate-500 text-[15px] leading-relaxed mb-6 line-clamp-4">
                  {data.description}
                </p>

                <div className="inline-flex items-baseline gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-8">
                  <h4 className="text-[28px] font-[900] text-[#111827]">
                    ${discountPrice}
                  </h4>
                  {originalPrice > discountPrice && (
                    <h3 className="text-[16px] text-slate-400 font-[500] line-through">
                      ${originalPrice}
                    </h3>
                  )}
                  {originalPrice > discountPrice && (
                    <span className="bg-[#e11d48] text-white text-[11px] font-[700] px-2 py-0.5 rounded uppercase">
                      {Math.round(
                        ((originalPrice - discountPrice) / originalPrice) * 100,
                      )}
                      % OFF
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 mb-8">
                  <div className="flex items-center border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden h-[54px] w-fit">
                    <button
                      className="w-12 h-full flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors"
                      onClick={decrementCount}
                    >
                      <span className="text-2xl font-light">-</span>
                    </button>
                    <span className="w-12 text-center font-[700] text-slate-900 border-x border-slate-100">
                      {count}
                    </span>
                    <button
                      className="w-12 h-full flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors"
                      onClick={incrementCount}
                    >
                      <span className="text-xl font-light">+</span>
                    </button>
                  </div>

                  <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-slate-100 shadow-sm hover:scale-110 transition-all cursor-pointer">
                    {click ? (
                      <AiFillHeart
                        size={28}
                        onClick={() => removeFromWishlistHandler(data)}
                        color="red"
                        title="Remove from wishlist"
                      />
                    ) : (
                      <AiOutlineHeart
                        size={28}
                        onClick={() => addToWishlistHandler(data)}
                        color="#333"
                        title="Add to wishlist"
                      />
                    )}
                  </div>
                </div>

                <div
                  className="w-full h-[54px] bg-[#2d2fb4] rounded-xl flex items-center justify-center gap-2 text-white font-[700] text-[18px] cursor-pointer hover:bg-[#2527a0] transition-all shadow-lg shadow-indigo-200 active:scale-95"
                  onClick={() => addToCartHandler(data._id ?? data.id)}
                >
                  <AiOutlineShoppingCart size={22} />
                  Add to cart
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ProductDetailsCard;
