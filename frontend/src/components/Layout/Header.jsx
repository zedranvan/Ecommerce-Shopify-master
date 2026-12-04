import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../../styles/styles";
import { categoriesData } from "../../static/data";
import {
  AiOutlineHeart,
  AiOutlineSearch,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io";
import { BiMenuAltLeft } from "react-icons/bi";
import { CgProfile } from "react-icons/cg";
import DropDown from "./DropDown";
import Navbar from "./Navbar";
import { useSelector } from "react-redux";
import { backend_url } from "../../server";
import {
  getBackendImageUrl,
  getBackendProductImageUrl,
} from "../../utils/imageUtils";
import Cart from "../cart/Cart";
import Wishlist from "../Wishlist/Wishlist";
import { RxCross1 } from "react-icons/rx";
import { IoEarthOutline } from "react-icons/io5";
import Logo from "./Logo";
import { useLanguage } from "../../context/LanguageContext";

const LangToggle = ({ className }) => {
  const { locale, toggleLocale } = useLanguage();
  return (
    <button
      type="button"
      onClick={toggleLocale}
      className={className}
      aria-label={locale === "en" ? "Switch to Chinese" : "切换到英文"}
      title={locale === "en" ? "中文" : "English"}
    >
      <IoEarthOutline size={22} />
    </button>
  );
};

const Header = ({ activeHeading }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { isSeller } = useSelector((state) => state.seller);
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { allProducts } = useSelector((state) => state.products);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchData, setSearchData] = useState(null);
  const [isFocused, setIsFocused] = useState(false);
  const [active, setActive] = useState(false);
  const [dropDown, setDropDown] = useState(false);
  const [openCart, setOpenCart] = useState(false);
  const [openWishlist, setOpenWishlist] = useState(false);
  const [open, setOpen] = useState(false);

  const trendingSearches = [
    "Macbook",
    "iPhone 15",
    "Headphones",
    "Gaming Monitor",
    "Smart Watch",
  ];

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchData(null);
      return;
    }
    const lower = term.toLowerCase().trim();
    const filtered =
      allProducts &&
      allProducts.filter((product) => {
        const name = (product.name || product.productName || "").toLowerCase();
        return name.includes(lower);
      });
    setSearchData(filtered);
  };

  const handleSearchSubmit = (e, customTerm) => {
    if (e) e.preventDefault();
    const q = customTerm || searchTerm.trim();
    if (q) {
      navigate(`/products?search=${encodeURIComponent(q)}`);
      setSearchData(null);
      setSearchTerm("");
    }
  };

  useEffect(() => {
    const onScroll = () => setActive(window.scrollY > 100);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Top Header */}
      <div className="bg-white border-b border-slate-50">
        <div className="w-full px-6 800px:px-14 hidden 800px:flex items-center justify-between py-5">
          <div>
            <Link to="/">
              <Logo />
            </Link>
          </div>

          {/* Search box */}
          <div className="w-[50%] relative group">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center"
            >
              <div
                className={`absolute left-4 transition-colors ${isFocused ? "text-indigo-600" : "text-slate-400"}`}
              >
                <AiOutlineSearch size={22} />
              </div>
              <input
                type="text"
                placeholder={t("header.searchPlaceholder")}
                value={searchTerm}
                onChange={handleSearchChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                className="h-[52px] w-full pl-12 pr-14 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white transition-all text-[15px] font-[500] placeholder:text-slate-400 shadow-sm"
                aria-label={t("header.searchAria")}
              />
              <div className="absolute right-2 flex items-center gap-2">
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setSearchData(null);
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-lg transition-all"
                  >
                    <RxCross1 size={14} />
                  </button>
                )}
                <button
                  type="submit"
                  className="h-[40px] px-4 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-[600] text-[14px] hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-95 border-0"
                  aria-label={t("header.search")}
                >
                  {t("header.search")}
                </button>
              </div>
            </form>

            {(searchTerm.trim() && searchData && searchData.length > 0) ||
            (isFocused && !searchTerm) ? (
              <div className="absolute w-full max-h-[70vh] overflow-y-auto bg-white/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] z-[100] p-3 mt-3 rounded-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
                {!searchTerm ? (
                  <div className="p-3">
                    <p className="text-[11px] font-[800] text-slate-400 uppercase tracking-wider mb-3">
                      {t("header.trendingSearches")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {trendingSearches.map((term) => (
                        <button
                          key={term}
                          onClick={() => handleSearchSubmit(null, term)}
                          className="px-4 py-2 rounded-full bg-slate-50 text-slate-600 text-[13px] font-[600] hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-100 hover:border-indigo-100"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="px-3 py-2 mb-2 border-b border-slate-50">
                      <p className="text-[11px] font-[800] text-slate-400 uppercase tracking-wider">
                        {t("header.searchResults")}
                      </p>
                    </div>
                    <div className="grid gap-1">
                      {searchData.slice(0, 8).map((i) => (
                        <Link
                          key={i._id}
                          to={`/product/${i._id}`}
                          onClick={() => {
                            setSearchData(null);
                            setSearchTerm("");
                          }}
                        >
                          <div className="w-full flex items-center p-2.5 hover:bg-indigo-50/50 rounded-xl transition-all group">
                            <div className="relative">
                              <img
                                src={getBackendProductImageUrl(
                                  backend_url,
                                  i.images?.[0],
                                )}
                                onError={(e) => {
                                  e.target.src = "/default-product.svg";
                                }}
                                width={54}
                                height={54}
                                alt=""
                                className="w-[54px] h-[54px] rounded-lg object-cover border border-slate-100 shadow-sm group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <div className="ml-4 flex-1">
                              <h1 className="text-[14px] font-[600] text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                                {i.name || i.productName}
                              </h1>
                              <div className="flex items-center gap-2 mt-0.5">
                                <p className="text-[13px] font-[700] text-emerald-600">
                                  ${i.discountPrice ?? i.discount_price ?? "0"}
                                </p>
                                {i.originalPrice && (
                                  <p className="text-[11px] text-slate-400 line-through">
                                    ${i.originalPrice}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-2 text-indigo-400">
                              <IoIosArrowForward size={18} />
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                    {searchData.length > 8 && (
                      <Link
                        to={`/products?search=${encodeURIComponent(
                          searchTerm.trim(),
                        )}`}
                        onClick={() => {
                          setSearchData(null);
                          setSearchTerm("");
                        }}
                        className="flex items-center justify-center w-full py-3.5 mt-2 rounded-xl bg-slate-50 hover:bg-indigo-600 hover:text-white text-slate-600 text-[14px] font-[700] transition-all border border-slate-100 hover:border-indigo-600"
                      >
                        {t("header.viewAllResults", { count: searchData.length })}
                      </Link>
                    )}
                  </>
                )}
              </div>
            ) : null}
          </div>

          <div>
            <Link
              to={`${isSeller ? "/dashboard" : "/shop-create"}`}
              className="px-6 py-2.5 bg-slate-900 text-white text-[14px] font-[700] rounded-xl flex items-center hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-100 active:scale-95"
            >
              {isSeller ? t("header.sellerDashboard") : t("header.becomeSeller")}
              <IoIosArrowForward className="ml-2" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div
        className={`${
          active
            ? "shadow-2xl fixed top-0 left-0 z-[100] animate-in slide-in-from-top duration-300"
            : ""
        } transition-all hidden 800px:flex items-center justify-between w-full bg-[#2d2fb4] h-[65px]`}
      >
        <div className="w-full px-6 800px:px-14 relative flex items-center justify-between">
          {/* 1. Left: Categories */}
          <div className="flex-1 flex justify-start">
            <div
              className="relative group"
              onMouseEnter={() => setDropDown(true)}
              onMouseLeave={() => setDropDown(false)}
            >
              <div className="relative h-[65px] w-[250px] hidden 1000px:block">
                <div className="absolute top-1/2 -translate-y-1/2 left-4 z-10 text-[#2d2fb4]">
                  <BiMenuAltLeft size={24} />
                </div>
                <button
                  className={`h-full w-full flex justify-between items-center pl-12 bg-white font-Poppins text-[15px] font-[700] select-none text-[#2d2fb4] transition-all hover:bg-slate-50 rounded-t-lg`}
                >
                  {t("header.categories")}
                  <IoIosArrowDown
                    size={18}
                    className="mr-4 text-slate-400 group-hover:rotate-180 transition-transform duration-300"
                  />
                </button>
                {dropDown && (
                  <DropDown
                    categoriesData={categoriesData}
                    setDropDown={setDropDown}
                  />
                )}
              </div>
            </div>
          </div>

          {/* 2. Middle: NavItems - Perfectly centered */}
          <div className="flex-1 flex justify-center">
            <Navbar active={activeHeading} />
          </div>

          {/* 3. Right: Icons */}
          <div className="flex-1 flex justify-end">
            <div className="flex items-center gap-6">
              <LangToggle className="p-2 rounded-xl text-white/90 hover:bg-white/10 transition-colors" />
              <div
                className="relative cursor-pointer group p-2 hover:bg-white/10 rounded-xl transition-colors"
                onClick={() => setOpenWishlist(true)}
              >
                <AiOutlineHeart
                  size={28}
                  className="text-white/80 group-hover:text-white transition-colors"
                />
                <span className="absolute -top-1 -right-1 rounded-full bg-emerald-500 w-[18px] h-[18px] text-white font-[800] text-[10px] flex items-center justify-center border-2 border-[#2d2fb4]">
                  {wishlist?.length || 0}
                </span>
              </div>

              <div
                className="relative cursor-pointer group p-2 hover:bg-white/10 rounded-xl transition-colors"
                onClick={() => setOpenCart(true)}
              >
                <AiOutlineShoppingCart
                  size={28}
                  className="text-white/80 group-hover:text-white transition-colors"
                />
                <span className="absolute -top-1 -right-1 rounded-full bg-emerald-500 w-[18px] h-[18px] text-white font-[800] text-[10px] flex items-center justify-center border-2 border-[#2d2fb4]">
                  {cart?.length || 0}
                </span>
              </div>

              <div className="relative cursor-pointer group">
                {isAuthenticated ? (
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 p-1 pl-3 bg-white/10 border border-white/10 rounded-full hover:bg-white/20 transition-all"
                  >
                    <span className="text-[13px] font-[700] text-white hidden 1200px:block">
                      {user?.name}
                    </span>
                    <img
                      src={getBackendImageUrl(backend_url, user?.avatar)}
                      onError={(e) => {
                        e.target.src = "/default-avatar.svg";
                      }}
                      className="w-[32px] h-[32px] rounded-full object-cover border border-white/20 shadow-lg"
                      alt=""
                    />
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="p-2 hover:bg-white/10 rounded-xl transition-colors block"
                  >
                    <CgProfile
                      size={28}
                      className="text-white/80 hover:text-white transition-colors"
                    />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Header */}
      <div
        className={`${
          active
            ? "shadow-2xl fixed top-0 left-0 z-[100] animate-in slide-in-from-top duration-300"
            : ""
        } w-full h-[70px] bg-white 800px:hidden flex items-center justify-between px-4 border-b border-slate-100`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(true)}
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <BiMenuAltLeft size={32} className="text-slate-800" />
          </button>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2">
          <Link to="/">
            <Logo />
          </Link>
        </div>

        <div className="flex items-center gap-1">
          <LangToggle className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors" />
          <div
            className="relative cursor-pointer p-2"
            onClick={() => setOpenCart(true)}
          >
            <AiOutlineShoppingCart size={28} className="text-slate-800" />
            <span className="absolute top-1 right-1 rounded-full bg-indigo-600 w-[18px] h-[18px] text-white font-[800] text-[10px] flex items-center justify-center border-2 border-white">
              {cart?.length || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Side Bar Mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] transition-opacity"
          onClick={() => setOpen(false)}
        >
          <div
            className="fixed top-0 left-0 w-[80%] max-w-[320px] h-full bg-white shadow-2xl overflow-y-auto animate-in slide-in-from-left duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 flex items-center justify-between border-b border-slate-50">
              <div
                className="relative"
                onClick={() => {
                  setOpenWishlist(true);
                  setOpen(false);
                }}
              >
                <AiOutlineHeart size={28} className="text-slate-800" />
                <span className="absolute -top-1 -right-1 rounded-full bg-red-500 w-[18px] h-[18px] text-white font-[800] text-[10px] flex items-center justify-center border-2 border-white">
                  {wishlist?.length || 0}
                </span>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-900 transition-colors"
              >
                <RxCross1 size={24} />
              </button>
            </div>

            <div className="p-5">
              <form
                onSubmit={(e) => {
                  handleSearchSubmit(e);
                  setOpen(false);
                }}
                className="relative mb-8"
              >
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <AiOutlineSearch size={20} />
                </div>
                <input
                  type="search"
                  placeholder={t("header.mobileSearchPlaceholder")}
                  className="w-full h-[50px] pl-11 pr-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white transition-all font-[500] text-[15px]"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  aria-label={t("header.searchAria")}
                />
              </form>

              <div className="space-y-1">
                <Navbar active={activeHeading} />
              </div>

              <div className="mt-8">
                <Link
                  to={`${isSeller ? "/dashboard" : "/shop-create"}`}
                  className="w-full h-[50px] bg-slate-900 text-white font-[800] rounded-xl flex items-center justify-center hover:bg-indigo-600 transition-all"
                  onClick={() => setOpen(false)}
                >
                  {isSeller ? t("header.goDashboard") : t("header.becomeSellerShort")}
                </Link>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 w-full p-5 border-t border-slate-50 mt-10">
              {isAuthenticated ? (
                <Link
                  to="/profile"
                  className="flex items-center gap-4 group"
                  onClick={() => setOpen(false)}
                >
                  <img
                    src={getBackendImageUrl(backend_url, user?.avatar)}
                    onError={(e) => {
                      e.target.src = "/default-avatar.svg";
                    }}
                    alt="Profile"
                    className="w-[50px] h-[50px] rounded-2xl border-2 border-indigo-100 group-hover:border-indigo-600 transition-all object-cover"
                  />
                  <div>
                    <p className="font-[800] text-slate-900 line-clamp-1">
                      {user?.name}
                    </p>
                    <p className="text-[12px] text-slate-400">{t("header.viewProfile")}</p>
                  </div>
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    className="h-[45px] flex items-center justify-center border border-slate-200 rounded-xl font-[700] text-slate-600 hover:bg-slate-50"
                    onClick={() => setOpen(false)}
                  >
                    {t("header.login")}
                  </Link>
                  <Link
                    to="/sign-up"
                    className="h-[45px] flex items-center justify-center bg-indigo-600 text-white rounded-xl font-[700] hover:bg-indigo-700"
                    onClick={() => setOpen(false)}
                  >
                    {t("header.joinFree")}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {openCart && <Cart setOpenCart={setOpenCart} />}
      {openWishlist && <Wishlist setOpenWishlist={setOpenWishlist} />}
    </>
  );
};

export default Header;
