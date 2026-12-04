import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllProductsShop } from "../../redux/actions/product";
import { backend_url } from "../../server";
import { getBackendImageUrl } from "../../utils/imageUtils";
import Ratings from "../Products/Ratings";

const AllReviews = () => {
  const { seller } = useSelector((state) => state.seller);
  const { products } = useSelector((state) => state.products);
  const dispatch = useDispatch();

  useEffect(() => {
    if (seller?._id) {
      dispatch(getAllProductsShop(seller._id));
    }
  }, [dispatch, seller?._id]);

  const allReviews =
    products &&
    products.flatMap((product) =>
      (product.reviews || []).map((rev) => ({
        ...rev,
        productName: product.name,
        productId: product._id,
      }))
    );

  const totalCount = allReviews?.length || 0;
  const avgRating =
    totalCount > 0
      ? (
          allReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / totalCount
        ).toFixed(1)
      : "0";

  return (
    <div className="w-full p-6 800px:p-8">
      <div className="mb-8">
        <h1 className="text-[24px] font-[800] text-slate-900">Shop Reviews</h1>
        <p className="text-slate-500 text-[14px] mt-1">
          All customer reviews for your shop products.
        </p>
        {totalCount > 0 && (
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-xl border border-amber-100">
              <span className="text-amber-600 text-[14px] font-[700]">
                Average rating
              </span>
              <Ratings rating={Number(avgRating)} />
              <span className="text-slate-900 font-[800]">{avgRating}/5</span>
            </div>
            <span className="text-slate-500 text-[14px] font-[600]">
              {totalCount} review{totalCount !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {allReviews &&
          allReviews.length > 0 &&
          allReviews.map((item, index) => (
            <div
              key={`${item.productId}-${item.user?._id}-${index}`}
              className="w-full flex flex-col sm:flex-row sm:items-start gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-slate-200 transition-colors"
            >
              <img
                src={getBackendImageUrl(backend_url, item.user?.avatar)}
                onError={(e) => {
                  e.target.src = "/default-avatar.svg";
                }}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-100 flex-shrink-0"
                alt=""
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-[700] text-slate-900">
                    {item.user?.name || "Customer"}
                  </span>
                  <Ratings rating={item.rating} />
                  <span className="text-slate-400 text-[12px] font-[600]">
                    {item.rating}/5
                  </span>
                </div>
                <p className="text-slate-600 text-[14px] leading-relaxed mb-2">
                  {item.comment}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-slate-400">
                  <span>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : ""}
                  </span>
                  {item.productName && (
                    <>
                      <span>·</span>
                      <span className="text-indigo-600 font-[600]">
                        Product: {item.productName}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

        {(!allReviews || allReviews.length === 0) && (
          <div className="text-center py-16 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-slate-500 text-[18px] font-[600]">
              No reviews yet for your shop.
            </p>
            <p className="text-slate-400 text-[14px] mt-2">
              Reviews will appear here after customers rate your products.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllReviews;
