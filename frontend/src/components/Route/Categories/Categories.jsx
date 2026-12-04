import React from "react";
import { useNavigate } from "react-router-dom";
import { brandingData, categoriesData } from "../../../static/data";
import styles from "../../../styles/styles";
import { useLanguage } from "../../../context/LanguageContext";

const Categories = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  return (
    <div className="bg-transparent font-Poppins">
      {/* Branding Section */}
      <div className={`${styles.section} hidden sm:block pt-10`}>
        <div className="branding grid grid-cols-2 lg:grid-cols-4 gap-6 w-full bg-white p-8 rounded-3xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-100">
          {brandingData &&
            brandingData.map((i, index) => (
              <div
                className="flex items-center gap-4 group transition-all"
                key={index}
              >
                <div className="text-[#2d2fb4] transition-transform duration-300 group-hover:scale-110">
                  {React.cloneElement(i.icon, { size: 32 })}
                </div>
                <div>
                  <h3 className="font-[800] text-slate-900 text-[15px] md:text-[16px] leading-tight mb-1">
                    {i.title}
                  </h3>
                  <p className="text-slate-400 text-[12px] md:text-[13px] font-[500]">
                    {i.Description}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Categories Grid Section */}
      <div
        className={`${styles.section} ${styles.section_padding}`}
        id="categories"
      >
        <div className="mb-8 group">
          <h2 className="text-[32px] font-[900] text-slate-900 flex items-center gap-4 tracking-tight">
            <span className="w-2 h-10 bg-indigo-600 rounded-full group-hover:h-12 transition-all"></span>
            {t("home.shopByCategory")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {categoriesData &&
            categoriesData.map((i) => {
              const handleSubmit = (item) => {
                navigate(`/products?category=${item.title}`);
              };
              return (
                <div
                  className="group relative bg-white h-[120px] rounded-2xl p-4 flex items-center justify-between cursor-pointer border border-slate-100 hover:border-[#2d2fb4]/30 hover:shadow-xl hover:shadow-indigo-100 transition-all duration-300 overflow-hidden active:scale-95"
                  key={i.id}
                  onClick={() => handleSubmit(i)}
                >
                  <div className="z-10 w-[60%]">
                    <h5 className="text-[17px] font-[800] text-slate-800 leading-[1.2] group-hover:text-[#2d2fb4] transition-colors">
                      {i.title}
                    </h5>
                    <span className="text-[12px] text-slate-400 font-[600] mt-1 inline-block opacity-0 group-hover:opacity-100 transition-opacity">
                      {t("home.viewAll")}
                    </span>
                  </div>

                  <div className="relative w-[100px] h-[100px] flex items-center justify-center transform group-hover:scale-110 transition-transform duration-500">
                    {/* Abstract background blur behind image */}
                    <div className="absolute inset-0 bg-slate-50 rounded-full scale-75 group-hover:bg-indigo-50 transition-colors" />
                    <img
                      src={i.image_Url || "/default-product.svg"}
                      onError={(e) => {
                        e.target.src = "/default-product.svg";
                      }}
                      width={100}
                      height={100}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain relative z-10 p-2"
                      alt=""
                    />
                  </div>

                  {/* Glass reflection effect on hover */}
                  <div className="absolute -inset-full h-full w-1/2 z-20 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default Categories;
