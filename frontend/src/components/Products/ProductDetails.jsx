import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../../styles/styles";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { useDispatch, useSelector } from "react-redux";
import { getAllProductsShop } from "../../redux/actions/product";
import { backend_url, server } from "../../server";
import {
  getBackendImageUrl,
  getBackendProductImageUrl,
} from "../../utils/imageUtils";
import {
  addToWishlist,
  removeFromWishlist,
} from "../../redux/actions/wishlist";
import { addTocart } from "../../redux/actions/cart";
import { toast } from "react-toastify";
import Ratings from "./Ratings";
import axios from "axios";

const ProductDetails = ({ data }) => {
  const { products } = useSelector((state) => state.products);
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const [count, setCount] = useState(1);
  const [click, setClick] = useState(false);
  const [select, setSelect] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getAllProductsShop(data && data?.shop._id));
    if (
      wishlist &&
      wishlist.find((i) => (i._id ?? i.id) === (data?._id ?? data?.id))
    ) {
      setClick(true);
    } else {
      setClick(false);
    }
  }, [data, wishlist, dispatch]);

  const removeFromWishlistHandler = (data) => {
    setClick(!click);
    dispatch(removeFromWishlist(data));
  };

  const addToWishlistHandler = (data) => {
    setClick(!click);
    dispatch(addToWishlist(data));
  };

  const addToCartHandler = (id) => {
    const isItemExists = cart && cart.find((i) => (i._id ?? i.id) === id);

    if (isItemExists) {
      toast.error("Item already in cart!");
    } else {
      if (data.stock < 1) {
        toast.error("Product stock limited!");
      } else {
        const cartData = { ...data, qty: count };
        dispatch(addTocart(cartData));
        toast.success("Item added to cart successfully!");
      }
    }
  };

  const buyNowHandler = () => {
    if (!isAuthenticated) {
      toast.error("Please login first.");
      return;
    }
    if (data.stock < count) {
      toast.error("Product stock limited!");
      return;
    }
    const shopId = data.shop?._id || data.shopId;
    const directBuy = [{ ...data, qty: count, shopId }];
    navigate("/checkout", { state: { directBuy } });
  };

  const incrementCount = () => {
    if (data.stock > count) {
      setCount(count + 1);
    } else {
      toast.error("Product stock limited!");
    }
  };
  const decrementCount = () => {
    if (count > 1) {
      setCount(count - 1);
    }
  };

  const totalReviewsLength =
    products &&
    products.reduce((acc, product) => acc + (product.reviews?.length || 0), 0);

  const totalRatings =
    products &&
    products.reduce(
      (acc, product) =>
        acc +
        (product.reviews?.reduce((sum, review) => sum + review.rating, 0) || 0),
      0,
    );

  const avg = totalRatings / totalReviewsLength || 0;
  const averageRating = avg.toFixed(1);

  const handleMessageSubmit = async () => {
    if (isAuthenticated) {
      const groupTitle = (data._id ?? data.id) + user._id;
      const userId = user._id;
      const sellerId = data.shop._id;
      await axios
        .post(`${server}/conversation/create-new-conversation`, {
          groupTitle,
          userId,
          sellerId,
        })
        .then((res) => {
          navigate(`/inbox?${res.data.conversation._id}`);
        })
        .catch((error) => {
          toast.error(error.response.data.message);
        });
    } else {
      toast.error("Please login to create a conversation");
    }
  };

  const rawImage = data?.images?.[select] ?? data?.image_Url?.[0]?.url;
  const filteredImageUrl = getBackendProductImageUrl(backend_url, rawImage);

  return (
    <div className="bg-white min-h-screen">
      {data ? (
        <div className={`${styles.section} w-[90%] 800px:w-[80%] pt-10`}>
          <div className="w-full bg-white rounded-3xl shadow-sm border border-slate-100 p-6 800px:p-10 mb-10">
            <div className="block w-full 800px:flex gap-12">
              {/* Left Side - Images */}
              <div className="w-full 800px:w-[50%]">
                <div className="relative group bg-slate-50/50 rounded-2xl p-4 overflow-hidden border border-slate-100 mb-6">
                  <img
                    src={filteredImageUrl}
                    onError={(e) => {
                      e.target.src = "/default-product.svg";
                    }}
                    alt=""
                    className="w-full h-[400px] 800px:h-[500px] object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Heart on top of image */}
                  <div className="absolute top-4 right-4 z-10">
                    {click ? (
                      <div
                        className="bg-white/80 backdrop-blur-sm p-3 rounded-full shadow-md hover:scale-110 transition-all cursor-pointer"
                        onClick={() => removeFromWishlistHandler(data)}
                      >
                        <AiFillHeart
                          size={24}
                          color="red"
                          title="Remove from wishlist"
                        />
                      </div>
                    ) : (
                      <div
                        className="bg-white/80 backdrop-blur-sm p-3 rounded-full shadow-md hover:scale-110 transition-all cursor-pointer"
                        onClick={() => addToWishlistHandler(data)}
                      >
                        <AiOutlineHeart
                          size={24}
                          color="#333"
                          title="Add to wishlist"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Thumbnails */}
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200">
                  {(data?.images || data?.image_Url)?.map((i, index) => {
                    const thumbUrl = typeof i === "string" ? i : i?.url ?? i;
                    const filteredThumb = getBackendProductImageUrl(
                      backend_url,
                      thumbUrl,
                    );

                    return (
                      <div
                        key={index}
                        className={`flex-shrink-0 cursor-pointer rounded-xl overflow-hidden border-2 transition-all p-1 ${
                          select === index
                            ? "border-[#2d2fb4] bg-white shadow-md"
                            : "border-transparent bg-slate-50 hover:border-slate-200"
                        }`}
                        onClick={() => setSelect(index)}
                      >
                        <img
                          src={filteredThumb}
                          onError={(e) => {
                            e.target.src = "/default-product.svg";
                          }}
                          alt=""
                          className="w-20 h-20 object-contain"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side - Info */}
              <div className="w-full 800px:w-[50%] pt-8 800px:pt-0 flex flex-col">
                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="bg-slate-100 text-[#2d2fb4] text-[12px] font-[700] px-3 py-1 rounded-full uppercase tracking-wider">
                      {data.category}
                    </span>
                    <span className="text-slate-400 text-[12px] font-[500]">
                      Product ID: {data._id?.slice(-8) || data.id}
                    </span>
                  </div>

                  <h1 className="text-[28px] 800px:text-[36px] font-[800] text-slate-900 leading-tight mb-4">
                    {data.name}
                  </h1>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="flex items-center bg-[#fef9c3] px-2 py-0.5 rounded">
                      <Ratings rating={data?.ratings} />
                      <span className="ml-2 font-[700] text-[#854d0e]">
                        {data?.ratings || 0}
                      </span>
                    </div>
                    <span className="text-slate-500 text-[14px] font-[500] hover:text-[#2d2fb4] cursor-pointer">
                      {data.reviews?.length || 0} Reviews
                    </span>
                    <span className="text-slate-200">|</span>
                    <span className="text-slate-500 text-[14px] font-[500] flex items-center gap-1">
                      <span className="text-[#16a34a] font-[700]">
                        {data?.sold_out || 0}
                      </span>{" "}
                      Sold
                    </span>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 inline-block mb-8">
                    <div className="flex items-baseline gap-3">
                      <h4 className="text-[32px] font-[900] text-[#111827]">
                        ${data.discountPrice || data.discount_price}
                      </h4>
                      {(data.originalPrice || data.price) >
                        (data.discountPrice || data.discount_price) && (
                        <h3 className="text-[18px] text-slate-400 font-[500] line-through">
                          ${data.originalPrice || data.price}
                        </h3>
                      )}
                      {(data.originalPrice || data.price) >
                        (data.discountPrice || data.discount_price) && (
                        <span className="bg-[#e11d48] text-white text-[12px] font-[700] px-2 py-0.5 rounded ml-2">
                          {Math.round(
                            (((data.originalPrice || data.price) -
                              (data.discountPrice || data.discount_price)) /
                              (data.originalPrice || data.price)) *
                              100,
                          )}
                          % OFF
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity and Actions */}
                  <div className="flex flex-wrap items-center gap-6 mb-10">
                    <div className="flex items-center border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden h-[54px]">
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

                    <div
                      className="flex-grow h-[54px] bg-[#2d2fb4] rounded-xl flex items-center justify-center gap-2 text-white font-[700] text-[18px] cursor-pointer hover:bg-[#2527a0] transition-all shadow-lg shadow-indigo-200 active:scale-95"
                      onClick={() => addToCartHandler(data._id ?? data.id)}
                    >
                      <AiOutlineShoppingCart size={22} />
                      Add to Cart
                    </div>
                    <div
                      className="w-full 800px:flex-grow-0 800px:w-[180px] h-[54px] bg-green-600 rounded-xl flex items-center justify-center gap-2 text-white font-[700] text-[18px] cursor-pointer hover:bg-green-700 transition-all shadow-lg shadow-green-200 active:scale-95"
                      onClick={buyNowHandler}
                    >
                      Buy Now
                    </div>
                  </div>
                </div>

                {/* Seller Area Card */}
                <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100 mt-auto">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Link to={`/shop/preview/${data?.shop._id}`}>
                        <img
                          src={getBackendImageUrl(
                            backend_url,
                            data?.shop?.avatar,
                          )}
                          onError={(e) => {
                            e.target.src = "/default-avatar.svg";
                          }}
                          alt=""
                          className="w-14 h-14 rounded-full border-2 border-white shadow-sm"
                        />
                      </Link>
                      <div>
                        <Link to={`/shop/preview/${data?.shop._id}`}>
                          <h3 className="text-slate-900 font-[800] text-[18px] hover:text-[#2d2fb4] transition-colors leading-tight">
                            {data.shop.name}
                          </h3>
                        </Link>
                        <div className="flex items-center gap-1 mt-1 text-[13px] font-[600]">
                          <span className="text-[#854d0e]">
                            ⭐ {averageRating}
                          </span>
                          <span className="text-slate-400">
                            ({totalReviewsLength} Ratings)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="bg-white border border-slate-200 hover:border-[#2d2fb4] text-slate-700 hover:text-[#2d2fb4] font-[700] px-4 py-2 rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-2 group"
                      onClick={handleMessageSubmit}
                    >
                      <AiOutlineMessage className="group-hover:scale-110 transition-transform" />
                      <span className="hidden 800px:block">Message</span>
                    </div>
                  </div>
                  <p className="text-slate-500 text-[14px] line-clamp-2 italic leading-relaxed">
                    "{data.shop.description}"
                  </p>
                </div>
              </div>
            </div>
          </div>

          <ProductDetailsInfo
            data={data}
            products={products}
            totalReviewsLength={totalReviewsLength}
            averageRating={averageRating}
          />
        </div>
      ) : (
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2d2fb4]"></div>
        </div>
      )}
    </div>
  );
};

const ProductDetailsInfo = ({
  data,
  products,
  totalReviewsLength,
  averageRating,
}) => {
  const [active, setActive] = useState(1);

  const tabClass = (id) =>
    `relative pb-4 text-[16px] 800px:text-[18px] font-[700] transition-all cursor-pointer ${
      active === id ? "text-[#2d2fb4]" : "text-slate-400 hover:text-slate-600"
    }`;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm mb-20">
      <div className="flex items-center gap-8 800px:gap-16 px-6 800px:px-10 bg-slate-50 border-b border-slate-100 pt-8">
        {[
          { id: 1, label: "Description" },
          { id: 2, label: `Reviews (${data.reviews?.length || 0})` },
          { id: 3, label: "Seller Info" },
        ].map((tab) => (
          <div key={tab.id} className="relative">
            <h5 className={tabClass(tab.id)} onClick={() => setActive(tab.id)}>
              {tab.label}
            </h5>
            {active === tab.id && (
              <div className="absolute bottom-0 left-0 w-full h-1 bg-[#2d2fb4] rounded-t-full shadow-[0_-2px_8px_rgba(45,47,180,0.4)]" />
            )}
          </div>
        ))}
      </div>

      <div className="p-6 800px:p-10 min-h-[300px]">
        {active === 1 && (
          <div className="prose max-w-none">
            <p className="text-slate-600 text-[17px] leading-[1.8] whitespace-pre-line">
              {data.description}
            </p>
          </div>
        )}

        {active === 2 && (
          <div className="grid grid-cols-1 gap-8">
            {data.reviews?.map((item, index) => (
              <div
                key={index}
                className="flex gap-4 p-6 bg-slate-50/50 rounded-2xl border border-slate-100"
              >
                <img
                  src={getBackendImageUrl(backend_url, item.user?.avatar)}
                  onError={(e) => {
                    e.target.src = "/default-avatar.svg";
                  }}
                  alt=""
                  className="w-12 h-12 rounded-full border-2 border-white shadow-sm flex-shrink-0"
                />
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-[800] text-slate-900">
                      {item.user.name}
                    </h4>
                    <Ratings rating={item.rating} />
                  </div>
                  <p className="text-slate-600 leading-relaxed font-[400] text-[15px]">
                    {item.comment}
                  </p>
                  <span className="text-slate-400 text-[12px] mt-2 block">
                    2 weeks ago
                  </span>
                </div>
              </div>
            ))}
            {data.reviews?.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10">
                <div className="p-4 bg-slate-50 rounded-full mb-3">
                  <AiOutlineMessage size={32} className="text-slate-300" />
                </div>
                <h5 className="text-slate-400 font-[500]">
                  No reviews found for this product!
                </h5>
              </div>
            )}
          </div>
        )}

        {active === 3 && (
          <div className="w-full grid grid-cols-1 800px:grid-cols-2 gap-10">
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={getBackendImageUrl(backend_url, data?.shop?.avatar)}
                  onError={(e) => {
                    e.target.src = "/default-avatar.svg";
                  }}
                  className="w-20 h-20 rounded-full border-4 border-white shadow-md"
                  alt=""
                />
                <div>
                  <h3 className="text-[22px] font-[900] text-slate-900">
                    {data.shop.name}
                  </h3>
                  <div className="flex items-center gap-1 text-[#854d0e] font-[700]">
                    <Ratings rating={averageRating} />
                    <span className="ml-1">({averageRating}/5)</span>
                  </div>
                </div>
              </div>
              <p className="text-slate-600 leading-[1.7] mb-8 italic">
                "{data.shop.description}"
              </p>
              <Link to={`/shop/preview/${data.shop._id}`}>
                <div className="inline-flex items-center px-6 py-3 bg-[#2d2fb4] text-white font-[700] rounded-xl hover:bg-[#2527a0] transition-all shadow-md active:scale-95">
                  Visit Store
                </div>
              </Link>
            </div>

            <div className="space-y-4 pt-4">
              {[
                {
                  label: "Joined on",
                  value: data.shop?.createdAt?.slice(0, 10),
                  icon: "📅",
                },
                {
                  label: "Total Products",
                  value: products?.length || 0,
                  icon: "📦",
                },
                { label: "Trust Score", value: "98%", icon: "✅" },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-indigo-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{stat.icon}</span>
                    <span className="text-slate-500 font-[600]">
                      {stat.label}
                    </span>
                  </div>
                  <span className="text-slate-900 font-[800]">
                    {stat.value}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
                <div className="flex items-center gap-3">
                  <span className="text-xl">⭐</span>
                  <span className="text-slate-500 font-[600]">
                    Store Rating
                  </span>
                </div>
                <span className="text-[#2d2fb4] font-[800]">
                  {averageRating} / 5.0
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
