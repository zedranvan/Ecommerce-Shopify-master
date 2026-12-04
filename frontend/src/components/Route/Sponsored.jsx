import React from "react";
import styles from "../../styles/styles";

const Sponsored = () => {
  const logoClass =
    "w-full max-w-[120px] h-[40px] lg:h-[50px] object-contain hover:opacity-80 transition-opacity";
  const logoSize = { width: 120, height: 50 };

  return (
    <div
      className={`${styles.section} hidden sm:block bg-white py-6 px-5 mb-8 cursor-pointer rounded-xl shadow-sm border border-slate-100`}
    >
      <div className="flex justify-between w-full items-center gap-10">
        <div className="flex items-center justify-center w-full">
          <img
            src="https://logos-world.net/wp-content/uploads/2020/04/Sony-Logo.png"
            onError={(e) => {
              e.target.src =
                "https://cdn.worldvectorlogo.com/logos/sony-logo-1.svg";
            }}
            width={logoSize.width}
            height={logoSize.height}
            loading="lazy"
            decoding="async"
            alt=""
            className={logoClass}
          />
        </div>
        <div className="flex items-center justify-center w-full">
          <img
            src="https://logos-world.net/wp-content/uploads/2020/08/Dell-Logo-1989-2016.png"
            onError={(e) => {
              e.target.src = "https://cdn.worldvectorlogo.com/logos/dell-1.svg";
            }}
            width={logoSize.width}
            height={logoSize.height}
            loading="lazy"
            decoding="async"
            alt=""
            className={logoClass}
          />
        </div>
        <div className="flex items-center justify-center w-full">
          <img
            src="https://logos-world.net/wp-content/uploads/2020/05/LG-Logo.png"
            onError={(e) => {
              e.target.src = "https://cdn.worldvectorlogo.com/logos/lg-1.svg";
            }}
            width={logoSize.width}
            height={logoSize.height}
            loading="lazy"
            decoding="async"
            alt=""
            className={logoClass}
          />
        </div>
        <div className="flex items-center justify-center w-full">
          <img
            src="https://logos-world.net/wp-content/uploads/2020/04/Apple-Logo.png"
            onError={(e) => {
              e.target.src =
                "https://cdn.worldvectorlogo.com/logos/apple-14.svg";
            }}
            width={logoSize.width}
            height={logoSize.height}
            loading="lazy"
            decoding="async"
            alt=""
            className={logoClass}
          />
        </div>
        <div className="flex items-center justify-center w-full">
          <img
            src="https://logos-world.net/wp-content/uploads/2020/04/Adidas-Logo.png"
            onError={(e) => {
              e.target.src =
                "https://cdn.worldvectorlogo.com/logos/adidas-3.svg";
            }}
            width={logoSize.width}
            height={logoSize.height}
            loading="lazy"
            decoding="async"
            alt=""
            className={logoClass}
          />
        </div>
        <div className="flex items-center justify-center w-full">
          <img
            src="https://logos-world.net/wp-content/uploads/2020/04/Samsung-Logo.png"
            onError={(e) => {
              e.target.src =
                "https://cdn.worldvectorlogo.com/logos/samsung.svg";
            }}
            width={logoSize.width}
            height={logoSize.height}
            loading="lazy"
            decoding="async"
            alt=""
            className={logoClass}
          />
        </div>
      </div>
    </div>
  );
};

export default Sponsored;
