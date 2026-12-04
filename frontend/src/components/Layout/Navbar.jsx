import React from "react";
import { Link } from "react-router-dom";
import { navItems } from "../../static/data";
import { useLanguage } from "../../context/LanguageContext";

const Navbar = ({ active }) => {
  const { t } = useLanguage();
  return (
    <div className="flex 800px:flex-row items-center 800px:gap-1 flex-nowrap whitespace-nowrap">
      {navItems &&
        navItems.map((i, index) => (
          <div key={index} className="w-auto">
            <Link
              to={i.url}
              className={`
                            relative flex items-center px-4 h-[65px] font-Poppins text-[15px] font-[600] transition-all duration-300
                            ${
                              active === index + 1
                                ? "text-white opacity-100"
                                : "text-white/70 hover:text-white hover:bg-white/5 800px:hover:bg-transparent"
                            }
                        `}
            >
              {t(i.titleKey)}
              {active === index + 1 && (
                <div className="absolute bottom-0 left-4 right-4 h-1 bg-emerald-400 rounded-t-full hidden 800px:block"></div>
              )}
              {active === index + 1 && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-emerald-400 rounded-r-full 800px:hidden"></div>
              )}
            </Link>
          </div>
        ))}
    </div>
  );
};

export default Navbar;
