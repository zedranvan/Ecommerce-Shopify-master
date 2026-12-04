import React from "react";
import { useNavigate } from "react-router-dom";

const DropDown = ({ categoriesData, setDropDown }) => {
  const navigate = useNavigate();
  const submitHandle = (i) => {
    navigate(`/products?category=${i.title}`);
    setDropDown(false);
    window.location.reload();
  };

  return (
    <div className="absolute top-[65px] left-0 w-[250px] bg-white rounded-b-2xl shadow-2xl z-[100] border border-slate-100 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
      {categoriesData &&
        categoriesData.map((i, index) => (
          <div
            key={index}
            className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 cursor-pointer transition-all group"
            onClick={() => submitHandle(i)}
          >
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center group-hover:bg-white transition-colors overflow-hidden border border-transparent group-hover:border-slate-100">
              <img
                src={i.image_Url || "/default-product.svg"}
                onError={(e) => {
                  e.target.src = "/default-product.svg";
                }}
                className="w-5 h-5 object-contain"
                alt={i.title}
              />
            </div>
            <h3 className="text-[14px] font-[600] text-slate-600 group-hover:text-indigo-600 transition-colors select-none">
              {i.title}
            </h3>
          </div>
        ))}
    </div>
  );
};

export default DropDown;
