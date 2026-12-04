import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import Footer from "../components/Layout/Footer";
import Header from "../components/Layout/Header";
import Loader from "../components/Layout/Loader";
import ProductCard from "../components/Route/ProductCard/ProductCard";
import styles from "../styles/styles";
import { RxMix } from "react-icons/rx";
import { IoChevronDownOutline } from "react-icons/io5";

const PRICE_RANGES = [
  { label: "All prices", value: "", min: null, max: null },
  { label: "Under $25", value: "0-25", min: 0, max: 25 },
  { label: "$25 – $50", value: "25-50", min: 25, max: 50 },
  { label: "$50 – $100", value: "50-100", min: 50, max: 100 },
  { label: "$100 – $250", value: "100-250", min: 100, max: 250 },
  { label: "$250+", value: "250-max", min: 250, max: null },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || "";
  const categoryFilter = searchParams.get("category") || "";
  const priceRange = searchParams.get("price") || "";
  const sortBy = searchParams.get("sort") || "newest";

  const { allProducts, isLoading } = useSelector((state) => state.products);
  const [data, setData] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);

  const categories = useMemo(() => {
    if (!allProducts?.length) return [];
    const set = new Set();
    allProducts.forEach((p) => p.category && set.add(p.category));
    return Array.from(set).sort();
  }, [allProducts]);

  const priceRangeConfig = useMemo(() => {
    if (!priceRange) return { min: null, max: null };
    const found = PRICE_RANGES.find((r) => r.value === priceRange);
    if (found) return { min: found.min, max: found.max };
    return { min: null, max: null };
  }, [priceRange]);

  useEffect(() => {
    if (!allProducts) {
      setData([]);
      return;
    }
    let list = [...allProducts];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      list = list.filter((p) => (p.name || "").toLowerCase().includes(term));
    }
    if (categoryFilter) {
      list = list.filter((p) => p.category === categoryFilter);
    }
    const { min: pMin, max: pMax } = priceRangeConfig;
    if (pMin != null || pMax != null) {
      list = list.filter((p) => {
        const price = p.discountPrice ?? p.discount_price ?? p.originalPrice ?? p.price ?? 0;
        if (pMin != null && price < pMin) return false;
        if (pMax != null && price > pMax) return false;
        return true;
      });
    }
    if (sortBy === "price-asc") {
      list.sort((a, b) => (a.discountPrice ?? a.discount_price ?? a.originalPrice ?? a.price ?? 0) - (b.discountPrice ?? b.discount_price ?? b.originalPrice ?? b.price ?? 0));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => (b.discountPrice ?? b.discount_price ?? b.originalPrice ?? b.price ?? 0) - (a.discountPrice ?? a.discount_price ?? a.originalPrice ?? a.price ?? 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    setData(list);
  }, [allProducts, searchTerm, categoryFilter, priceRangeConfig.min, priceRangeConfig.max, sortBy]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === "" || v == null) next.delete(k);
      else next.set(k, String(v));
    });
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(searchTerm ? { search: searchTerm } : {}), { replace: true });
  };

  const hasActiveFilters = categoryFilter || priceRange || sortBy !== "newest";

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : (
        <div>
          <Header activeHeading={3} />
          <br />
          <br />
          <div className={styles.section}>
            {/* Filter bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFilterOpen(!filterOpen)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-[700] text-[14px] hover:bg-slate-200 transition-all"
                >
                  <RxMix size={20} />
                  Filters
                  {hasActiveFilters && (
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] flex items-center justify-center">
                      !
                    </span>
                  )}
                </button>
                {searchTerm && (
                  <span className="text-slate-500 text-[14px]">
                    Search: <strong className="text-slate-800">&quot;{searchTerm}&quot;</strong>
                  </span>
                )}
                <span className="text-slate-400 text-[13px]">
                  {data.length} product{data.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => updateParams({ sort: e.target.value })}
                  className="h-[42px] pl-4 pr-10 rounded-xl border border-slate-200 bg-white text-slate-700 text-[14px] font-[600] cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-[13px] font-[700] hover:bg-slate-50"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {filterOpen && (
              <div className="mb-6 p-6 rounded-2xl bg-slate-50 border border-slate-100">
                <h4 className="text-[13px] font-[800] text-slate-500 uppercase tracking-wider mb-4">Refine by</h4>
                <div className="flex flex-wrap gap-6">
                  <div>
                    <label className="block text-[12px] font-[700] text-slate-500 uppercase tracking-wider mb-2">Category</label>
                    <select
                      value={categoryFilter}
                      onChange={(e) => updateParams({ category: e.target.value })}
                      className="min-w-[200px] h-[44px] pl-4 pr-10 rounded-xl border border-slate-200 bg-white text-slate-700 text-[14px] font-[600] cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="">All categories</option>
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] font-[700] text-slate-500 uppercase tracking-wider mb-2">Price</label>
                    <select
                      value={priceRange}
                      onChange={(e) => updateParams({ price: e.target.value })}
                      className="min-w-[180px] h-[44px] pl-4 pr-10 rounded-xl border border-slate-200 bg-white text-slate-700 text-[14px] font-[600] cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      {PRICE_RANGES.map((r) => (
                        <option key={r.value || "all"} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2 md:gap-[25px] lg:grid-cols-4 lg:gap-[25px] xl:grid-cols-5 xl:gap-[30px] mb-12">
              {data && data.map((i, index) => <ProductCard data={i} key={i._id || index} />)}
            </div>
            {data && data.length === 0 ? (
              <h1 className="text-center w-full pb-[100px] text-[20px] text-slate-500">
                No products found. Try changing filters or search.
              </h1>
            ) : null}
          </div>
          <Footer />
        </div>
      )}
    </>
  );
};

export default ProductsPage;
