import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "../../../styles/styles";
import {
  AiFillHeart,
  AiFillStar,
  AiOutlineEye,
  AiOutlineHeart,
  AiOutlineShoppingCart,
  AiOutlineStar,
} from "react-icons/ai";
import { backend_url } from "../../../server";
import { getBackendProductImageUrl } from "../../../utils/imageUtils";
import ProductDetailsCard from "../ProductDetailsCard/ProductDetailsCard.jsx";
import { useDispatch, useSelector } from "react-redux";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../../redux/actions/wishlist";
import { addTocart } from "../../../redux/actions/cart";
import { toast } from "react-toastify";
import Ratings from "../../Products/Ratings";

const ProductCard = ({ data, isEvent }) => {
  const { wishlist } = useSelector((state) => state.wishlist);
  const { cart } = useSelector((state) => state.cart);
  const [click, setClick] = useState(false);
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();

  // 兼容后端格式(images)与静态数据格式(image_Url)；相对路径用 backend_url 拼接，无图用默认图
  const rawImage = data.images?.[0] ?? data.image_Url?.[0]?.url;
  const imageUrl = getBackendProductImageUrl(backend_url, rawImage);
  const originalPrice = data.originalPrice ?? data.price;
  const discountPrice = data.discountPrice ?? data.discount_price;
  const productId = data._id ?? data.id;

  useEffect(() => {
    if (wishlist && wishlist.find((i) => (i._id ?? i.id) === productId)) {
      setClick(true);
    } else {
      setClick(false);
    }
  }, [wishlist]);

  // Remove from wish list
  const removeFromWishlistHandler = (data) => {
    setClick(!click);
    dispatch(removeFromWishlist(data));
  };

  // add to wish list
  const addToWishlistHandler = (data) => {
    setClick(!click);
    dispatch(addToWishlist(data));
  };

  // Add to cart
  const addToCartHandler = (id) => {
    const isItemExists = cart && cart.find((i) => i._id === id);

    if (isItemExists) {
      toast.error("item already in cart!");
    } else {
      if (data.stock < 1) {
        toast.error("Product stock limited!");
      } else {
        const cartData = { ...data, qty: 1 };
        dispatch(addTocart(cartData));
        toast.success("Item added to cart Successfully!");
      }
    }
  };

  return (
    <>
      <div className="w-full h-[400px] bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 group relative p-4 cursor-pointer overflow-hidden border border-transparent hover:border-slate-100">
        {/* Discount Badge */}
        {originalPrice > discountPrice && (
          <div className="absolute top-4 left-4 z-10 bg-[#e11d48] text-white text-[11px] font-[700] px-2 py-1 rounded-full uppercase tracking-wider shadow-sm">
            {Math.round(
              ((originalPrice - discountPrice) / originalPrice) * 100,
            )}
            % OFF
          </div>
        )}

        {/* Wishlist Icon - Refined Overlay */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-3 translate-x-12 group-hover:translate-x-0 transition-transform duration-300">
          <div className="bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md hover:bg-white hover:scale-110 transition-all">
            {click ? (
              <AiFillHeart
                size={20}
                className="cursor-pointer"
                onClick={() => removeFromWishlistHandler(data)}
                color="red"
                title="Remove from wishlist"
              />
            ) : (
              <AiOutlineHeart
                size={20}
                className="cursor-pointer"
                onClick={() => addToWishlistHandler(data)}
                color="#333"
                title="Add to wishlist"
              />
            )}
          </div>
          <div
            className="bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md hover:bg-white hover:scale-110 transition-all"
            onClick={() => setOpen(!open)}
          >
            <AiOutlineEye
              size={20}
              className="cursor-pointer"
              color="#333"
              title="Quick view"
            />
          </div>
          <div
            className="bg-white/80 backdrop-blur-sm p-2 rounded-full shadow-md hover:bg-white hover:scale-110 transition-all"
            onClick={() => addToCartHandler(productId)}
          >
            <AiOutlineShoppingCart
              size={20}
              className="cursor-pointer"
              color="#444"
              title="Add to cart"
            />
          </div>
        </div>

        {/* Product Image Section */}
        <Link
          to={`${isEvent === true ? `/product/${productId}?isEvent=true` : `/product/${productId}`}`}
        >
          <div className="w-full h-[180px] flex items-center justify-center p-2 rounded-xl bg-slate-50/50 group-hover:bg-slate-50 transition-colors duration-300">
            <img
              src={imageUrl}
              onError={(e) => {
                e.target.src = "/default-product.svg";
              }}
              alt=""
              width={240}
              height={180}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        </Link>

        <div className="pt-4">
          {/* Shop Name */}
          <Link
            to={`${isEvent === true ? `/product/${productId}?isEvent=true` : `/product/${productId}`}`}
          >
            <h5 className="text-[#6b7280] text-[13px] font-[600] uppercase tracking-tight hover:text-[#2d2fb4] transition-colors">
              {data.shop.name}
            </h5>
          </Link>

          {/* Product Title */}
          <Link to={`/product/${productId}`}>
            <h4 className="pt-1 pb-2 font-[600] text-[#1f2937] leading-[1.4] h-[45px] overflow-hidden text-[16px] group-hover:text-[#2d2fb4] transition-colors">
              {data.name.length > 45
                ? data.name.slice(0, 45) + "..."
                : data.name}
            </h4>

            {/* Rating Component */}
            <div className="flex py-1">
              <Ratings rating={data?.ratings} />
              <span className="text-[12px] text-[#9ca3af] ml-2 font-[500]">
                (32)
              </span>
            </div>

            {/* Price Section */}
            <div className="pt-3 flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <h5 className="font-[800] text-[20px] text-[#111827]">
                  $
                  {originalPrice === 0
                    ? originalPrice
                    : discountPrice}
                </h5>
                {originalPrice > 0 && (
                  <h4 className="text-[14px] text-[#9ca3af] line-through font-[500]">
                    ${originalPrice}
                  </h4>
                )}
              </div>

              <div className="bg-[#f0fdf4] px-2 py-0.5 rounded text-[#16a34a] text-[12px] font-[600]">
                {data?.sold_out ?? data?.total_sell ?? 0} Sold
              </div>
            </div>
          </Link>
        </div>

        {/* Quick View Popup */}
        {open && <ProductDetailsCard setOpen={setOpen} data={data} />}
      </div>
    </>
  );
};

export default ProductCard;
