import React from "react";
import {
  AiFillFacebook,
  AiFillInstagram,
  AiFillYoutube,
  AiOutlineTwitter,
} from "react-icons/ai";
import { Link } from "react-router-dom";
import {
  footercompanyLinks,
  footerProductLinks,
  footerSupportLinks,
} from "../../static/data";
import Logo from "./Logo";
import { useSiteAppearance } from "../../utils/siteAppearance";
import { useLanguage } from "../../context/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();
  const appearance = useSiteAppearance();
  const themeCfg = appearance?.theme || {};
  const footerCfg = appearance?.footer || {};

  const primaryColor = themeCfg?.primaryColor || "#342ac8";
  const accentColor = themeCfg?.accentColor || "#56d879";

  const companyLinks =
    Array.isArray(footerCfg?.companyLinks) && footerCfg.companyLinks.length
      ? footerCfg.companyLinks
      : footerProductLinks;
  const shopLinks =
    Array.isArray(footerCfg?.shopLinks) && footerCfg.shopLinks.length
      ? footerCfg.shopLinks
      : footercompanyLinks;
  const supportLinks =
    Array.isArray(footerCfg?.supportLinks) && footerCfg.supportLinks.length
      ? footerCfg.supportLinks
      : footerSupportLinks;

  const footerDescription =
    footerCfg?.description || t("footer.defaultDescription");
  const footerCopyright =
    footerCfg?.copyright || t("footer.defaultCopyright");
  const footerTermsText = footerCfg?.termsText || t("footer.defaultTerms");

  const isValidLink = (v) => v && v !== "#";

  return (
    <div className="bg-[#000] text-white">
      <div
        className="md:flex md:justify-between md:items-center sm:px-12 px-4 py-7"
        style={{ backgroundColor: primaryColor }}
      >
        <h1 className="lg:text-4xl text-3xl md:mb-0 mb-6 lg:leading-normal font-semibold md:w-2/5">
          <span style={{ color: accentColor }}>{t("footer.subscribeLead")}</span>{" "}
          {t("footer.subscribeRest")}
          <br />
          {t("footer.subscribeLine2")}
        </h1>
        <div>
          <input
            type="text"
            required
            placeholder={t("footer.emailPlaceholder")}
            className="text-gray-800
                sm:w-72 w-full sm:mr-5 mr-1 lg:mb-0 mb-4 py-2.5 rounded px-2 focus:outline-none"
          />
          <button
            className="duration-300 px-5 py-2.5 rounded-md text-whie md:w-auto w-full"
            style={{ backgroundColor: accentColor }}
          >
            {t("footer.submit")}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:gird-cols-3 lg:grid-cols-4 gap-6 sm:px-8 px-5 py-16 sm:text-center">
        <ul className="px-5 text-center sm:text-start flex sm:block flex-col items-center">
          {footerCfg?.logoUrl ? (
            <img
              src={footerCfg.logoUrl}
              alt="footer-logo"
              style={{ filter: "brightness(0) invert(1)" }}
              className="h-[40px] w-auto"
            />
          ) : (
            <Logo style={{ filter: "brightness(0) invert(1)" }} />
          )}
          <br />
          <p>{footerDescription}</p>
          <div className="flex items-center mt-[15px]">
            <AiFillFacebook size={25} className="cursor-pointer" />
            <AiOutlineTwitter
              size={25}
              style={{ marginLeft: "15px", cursor: "pointer" }}
            />
            <AiFillInstagram
              size={25}
              style={{ marginLeft: "15px", cursor: "pointer" }}
            />
            <AiFillYoutube
              size={25}
              style={{ marginLeft: "15px", cursor: "pointer" }}
            />
          </div>
        </ul>

        <ul className="text-center sm:text-start">
          <h1 className="mb-1 font-semibold">{t("footer.company")}</h1>
          {companyLinks.map((link, index) => (
            <li key={index}>
              {isValidLink(link?.link) ? (
                <Link
                  className="text-gray-400 hover:text-teal-400 duration-300
                   text-sm cursor-pointer leading-6"
                  to={link.link}
                >
                  {link.name}
                </Link>
              ) : (
                <span className="text-gray-400 text-sm leading-6">
                  {link.name}
                </span>
              )}
            </li>
          ))}
        </ul>

        <ul className="text-center sm:text-start">
          <h1 className="mb-1 font-semibold">{t("footer.shop")}</h1>
          {shopLinks.map((link, index) => (
            <li key={index}>
              {isValidLink(link?.link) ? (
                <Link
                  className="text-gray-400 hover:text-teal-400 duration-300
                   text-sm cursor-pointer leading-6"
                  to={link.link}
                >
                  {link.name}
                </Link>
              ) : (
                <span className="text-gray-400 text-sm leading-6">
                  {link.name}
                </span>
              )}
            </li>
          ))}
        </ul>

        <ul className="text-center sm:text-start">
          <h1 className="mb-1 font-semibold">{t("footer.support")}</h1>
          {supportLinks.map((link, index) => (
            <li key={index}>
              {isValidLink(link?.link) ? (
                <Link
                  className="text-gray-400 hover:text-teal-400 duration-300
                   text-sm cursor-pointer leading-6"
                  to={link.link}
                >
                  {link.name}
                </Link>
              ) : (
                <span className="text-gray-400 text-sm leading-6">
                  {link.name}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10
         text-center pt-2 text-gray-400 text-sm pb-8"
      >
        <span>{footerCopyright}</span>
        <span>{footerTermsText}</span>
        <div className="sm:block flex items-center justify-center w-full">
          <Logo />
        </div>
      </div>
    </div>
  );
};

export default Footer;
