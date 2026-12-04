import React from "react";
import { Link } from "react-router-dom";
import styles from "../../../styles/styles";

import { useSiteAppearance } from "../../../utils/siteAppearance";
import { useLanguage } from "../../../context/LanguageContext";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1920&q=80";
const HERO_IMAGE_SMALL =
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=960&q=75";

const Hero = () => {
  const { t } = useLanguage();
  const appearance = useSiteAppearance();
  const heroCfg = appearance?.hero || {};
  const themeCfg = appearance?.theme || {};

  const heroTitle = heroCfg?.title || t("hero.defaultTitle");
  const heroSubtitle = heroCfg?.subtitle || t("hero.defaultSubtitle");
  const heroImage = heroCfg?.imageUrl || HERO_IMAGE;
  const primaryColor = themeCfg?.primaryColor || "#2d2fb4";

  const titleLines = heroTitle.split("\n").filter(Boolean);

  return (
    <div className="relative min-h-[50vh] 800px:min-h-[65vh] w-full flex items-center overflow-hidden">
      {/* LCP image: high priority, no async decoding so it paints immediately */}
      <img
        src={heroImage}
        srcSet={`${heroImage} 1920w`}
        sizes="100vw"
        alt=""
        fetchPriority="high"
        width={1920}
        height={1080}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0 bg-no-repeat bg-center bg-cover"
        style={{
          backgroundImage: "linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.3))",
        }}
        aria-hidden
      />
      <div className={`${styles.section} w-[90%] 800px:w-[60%] relative z-10`}>
        <h1
          className={`text-[35px] leading-[1.2] 800px:text-[68px] text-[#ffffff] font-[900] drop-shadow-md`}
        >
          {titleLines.map((line, idx) => (
            <React.Fragment key={`${idx}-${line}`}>
              {line}
              {idx !== titleLines.length - 1 ? <br /> : null}
            </React.Fragment>
          ))}
        </h1>
        <p className="pt-5 text-[18px] 800px:text-[20px] font-[Poppins] font-[500] text-[#ffffff] leading-[1.6] drop-shadow-sm opacity-90">
          {heroSubtitle}
        </p>
        <Link to="/products" className="inline-block">
          <div
            className={`mt-10 h-[56px] w-[190px] bg-white flex items-center justify-center rounded-lg hover:bg-slate-100 transition-all shadow-lg active:scale-95`}
          >
            <span
              style={{ color: primaryColor }}
              className="font-[Poppins] text-[18px] font-[700]"
            >
              {t("hero.shopNow")}
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Hero;
