import React, { useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  footerProductLinks,
  footercompanyLinks,
  footerSupportLinks,
} from "../../static/data";
import {
  getSiteAppearance,
  resetSiteAppearance,
  setSiteAppearance,
} from "../../utils/siteAppearance";
import { useLanguage } from "../../context/LanguageContext";

const asTextValue = (v, fallback = "") => {
  if (v === undefined || v === null) return fallback;
  return String(v);
};

const serializeLinks = (links) => {
  if (!Array.isArray(links)) return "";
  return links
    .map((l) => {
      const name = (l?.name ?? "").toString().trim();
      const link = (l?.link ?? "").toString().trim();
      if (!name) return "";
      return link ? `${name}=${link}` : `${name}=`;
    })
    .filter(Boolean)
    .join("\n");
};

// Input format per line: "Label=/some-route" (or "Label=/" etc)
// If a line doesn't contain '=', it's treated as name with link '#'
const parseLinksText = (text) => {
  if (!text) return [];
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line) => {
    const sepIdx = line.indexOf("=");
    if (sepIdx === -1) return { name: line, link: "#" };
    const name = line.slice(0, sepIdx).trim();
    const link = line.slice(sepIdx + 1).trim();
    return { name, link: link || "#" };
  });
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const SiteAppearance = () => {
  const saved = getSiteAppearance();
  const { t } = useLanguage();

  const defaultPrimaryColor = "#342ac8";
  const defaultAccentColor = "#56d879";
  const defaultHeroTitle = "Elevate Your Lifestyle\nWith Premium Decor";
  const defaultHeroSubtitle =
    "Discover our curated selection of modern furniture and exquisite accessories. Crafted for those who appreciate the finer details of a beautiful home.";

  const defaultCompanyLinks = footerProductLinks;
  const defaultShopLinks = footercompanyLinks;
  const defaultSupportLinks = footerSupportLinks;

  const [primaryColor, setPrimaryColor] = useState(
    asTextValue(saved?.theme?.primaryColor, defaultPrimaryColor),
  );
  const [accentColor, setAccentColor] = useState(
    asTextValue(saved?.theme?.accentColor, defaultAccentColor),
  );

  const [heroTitle, setHeroTitle] = useState(
    asTextValue(saved?.hero?.title, defaultHeroTitle),
  );
  const [heroSubtitle, setHeroSubtitle] = useState(
    asTextValue(saved?.hero?.subtitle, defaultHeroSubtitle),
  );
  const [heroImageUrl, setHeroImageUrl] = useState(
    asTextValue(saved?.hero?.imageUrl, ""),
  );

  const [footerLogoUrl, setFooterLogoUrl] = useState(
    asTextValue(saved?.footer?.logoUrl, ""),
  );
  const [footerDescription, setFooterDescription] = useState(
    asTextValue(
      saved?.footer?.description,
      "The home and elements needeed to create beatiful products.",
    ),
  );
  const [footerCopyright, setFooterCopyright] = useState(
    asTextValue(
      saved?.footer?.copyright,
      "© 2023 ZedShop. All rights reserved.",
    ),
  );
  const [footerTermsText, setFooterTermsText] = useState(
    asTextValue(saved?.footer?.termsText, "Terms · Privacy Policy"),
  );

  const [companyLinksText, setCompanyLinksText] = useState(
    serializeLinks(saved?.footer?.companyLinks) ||
      serializeLinks(defaultCompanyLinks),
  );
  const [shopLinksText, setShopLinksText] = useState(
    serializeLinks(saved?.footer?.shopLinks) ||
      serializeLinks(defaultShopLinks),
  );
  const [supportLinksText, setSupportLinksText] = useState(
    serializeLinks(saved?.footer?.supportLinks) ||
      serializeLinks(defaultSupportLinks),
  );

  const companyLinks = useMemo(
    () => parseLinksText(companyLinksText),
    [companyLinksText],
  );
  const shopLinks = useMemo(
    () => parseLinksText(shopLinksText),
    [shopLinksText],
  );
  const supportLinks = useMemo(
    () => parseLinksText(supportLinksText),
    [supportLinksText],
  );

  const previewLinks = useMemo(() => {
    const pick = (arr) => (arr?.length ? arr : [{ name: "—", link: "#" }]);
    return {
      company: pick(companyLinks),
      shop: pick(shopLinks),
      support: pick(supportLinks),
    };
  }, [companyLinks, shopLinks, supportLinks]);

  const [saving, setSaving] = useState(false);

  const saveHandler = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const appearance = {
        theme: {
          primaryColor,
          accentColor,
        },
        hero: {
          title: heroTitle,
          subtitle: heroSubtitle,
          imageUrl: heroImageUrl,
        },
        footer: {
          logoUrl: footerLogoUrl,
          description: footerDescription,
          copyright: footerCopyright,
          termsText: footerTermsText,
          companyLinks,
          shopLinks,
          supportLinks,
        },
      };

      setSiteAppearance(appearance);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("siteAppearanceUpdated"));
      }
      toast.success("Appearance saved.");
    } catch (err) {
      toast.error("Failed");
    } finally {
      setSaving(false);
    }
  };

  const resetHandler = () => {
    resetSiteAppearance();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("siteAppearanceUpdated"));
    }
    toast.success("Appearance reset.");

    // Hard reset the UI for immediate screenshot correctness.
    setPrimaryColor(defaultPrimaryColor);
    setAccentColor(defaultAccentColor);
    setHeroTitle(defaultHeroTitle);
    setHeroSubtitle(defaultHeroSubtitle);
    setHeroImageUrl("");
    setFooterLogoUrl("");
    setFooterDescription(
      "The home and elements needeed to create beatiful products.",
    );
    setFooterCopyright("© 2023 ZedShop. All rights reserved.");
    setFooterTermsText("Terms · Privacy Policy");
    setCompanyLinksText(serializeLinks(defaultCompanyLinks));
    setShopLinksText(serializeLinks(defaultShopLinks));
    setSupportLinksText(serializeLinks(defaultSupportLinks));
  };

  const onHeroImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setHeroImageUrl(dataUrl);
    } catch {
      toast.error("Failed");
    }
  };

  const onFooterLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setFooterLogoUrl(dataUrl);
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="w-full p-4 800px:p-8">
      <div className="flex flex-col 800px:flex-row 800px:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[22px] font-[800] text-slate-900">
            {t("admin.appearance.title")}
          </h1>
          <p className="text-slate-500 text-[14px]">
            {t("admin.appearance.desc")}
          </p>
        </div>

        <button
          type="button"
          onClick={resetHandler}
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-[600] rounded-xl hover:bg-slate-50 transition-all"
        >
          {t("admin.appearance.reset")}
        </button>
      </div>

      <div className="w-full grid grid-cols-1 900px:grid-cols-2 gap-6 items-start">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 800px:p-8">
          <form onSubmit={saveHandler} className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-[16px] font-[800] text-slate-900">{t("admin.appearance.theme")}</h2>

              <div className="grid grid-cols-1 500px:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.primary")}
                  </label>
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full h-[48px] border border-slate-200 rounded-xl p-1"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.accent")}
                  </label>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-full h-[48px] border border-slate-200 rounded-xl p-1"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-[16px] font-[800] text-slate-900">
                {t("dashboard.event")}
              </h2>

              <div>
                <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                  {t("admin.appearance.heroTitle")}
                </label>
                <textarea
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  placeholder={"Hero title (use \\n for a second line)"}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                  {t("admin.appearance.heroSubtitle")}
                </label>
                <textarea
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  placeholder="Hero subtitle"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 500px:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.image")}
                  </label>
                  <input
                    type="text"
                    value={heroImageUrl}
                    onChange={(e) => setHeroImageUrl(e.target.value)}
                    placeholder="https://example.com/banner.jpg"
                    className="w-full h-[48px] px-4 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.upload")}
                  </label>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif,.webp"
                    onChange={onHeroImageUpload}
                    className="w-full h-[48px] px-2 rounded-xl border border-slate-200 text-slate-900 text-[14px]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-[16px] font-[800] text-slate-900">{t("dashboard.footer")}</h2>

              <div className="grid grid-cols-1 500px:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.footerLogo")}
                  </label>
                  <input
                    type="text"
                    value={footerLogoUrl}
                    onChange={(e) => setFooterLogoUrl(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="w-full h-[48px] px-4 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.upload")}
                  </label>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.gif,.webp"
                    onChange={onFooterLogoUpload}
                    className="w-full h-[48px] px-2 rounded-xl border border-slate-200 text-slate-900 text-[14px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                  {t("admin.appearance.footerDesc")}
                </label>
                <textarea
                  value={footerDescription}
                  onChange={(e) => setFooterDescription(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 500px:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.copyright")}
                  </label>
                  <input
                    type="text"
                    value={footerCopyright}
                    onChange={(e) => setFooterCopyright(e.target.value)}
                    className="w-full h-[48px] px-4 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.terms")}
                  </label>
                  <input
                    type="text"
                    value={footerTermsText}
                    onChange={(e) => setFooterTermsText(e.target.value)}
                    className="w-full h-[48px] px-4 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.company")} (one per line: `Label=/route`)
                  </label>
                  <textarea
                    value={companyLinksText}
                    onChange={(e) => setCompanyLinksText(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.shop")} (one per line: `Label=/route`)
                  </label>
                  <textarea
                    value={shopLinksText}
                    onChange={(e) => setShopLinksText(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-[700] text-slate-600 mb-2">
                    {t("admin.appearance.support")} (one per line: `Label=/route`)
                  </label>
                  <textarea
                    value={supportLinksText}
                    onChange={(e) => setSupportLinksText(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 text-[14px] outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-[52px] bg-slate-900 text-white font-[700] rounded-xl hover:bg-slate-800 transition-all disabled:opacity-70"
            >
              {saving ? t("admin.sellerManagement.saving") : t("admin.appearance.save")}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 800px:p-8">
          <h2 className="text-[16px] font-[800] text-slate-900 mb-4">
            {t("admin.appearance.preview")}
          </h2>

          <div
            className="relative w-full overflow-hidden rounded-2xl border border-slate-100"
            style={{
              height: 260,
              backgroundColor: primaryColor,
              backgroundImage: heroImageUrl
                ? `url(${heroImageUrl})`
                : undefined,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.35))",
              }}
            />
            <div className="relative p-5 h-full flex flex-col justify-center">
              <div className="text-white text-[22px] font-[900] leading-[1.2] drop-shadow-sm">
                {heroTitle.split("\n").map((line, idx) => (
                  <React.Fragment key={`${idx}-${line}`}>
                    {line}
                    {idx !==
                    heroTitle.split("\n").filter(Boolean).length - 1 ? (
                      <br />
                    ) : null}
                  </React.Fragment>
                ))}
              </div>
              <div className="text-white/95 text-[14px] mt-2 leading-[1.4] max-w-[520px]">
                {heroSubtitle}
              </div>
              <button
                type="button"
                style={{ backgroundColor: "#fff", color: primaryColor }}
                className="mt-4 h-[44px] w-[160px] rounded-lg font-[800] shadow-lg hover:opacity-95 transition-all"
              >
                {t("dashboard.viewShop")}
              </button>
            </div>
          </div>

          <div className="mt-6 bg-[#000] text-white rounded-2xl overflow-hidden border border-slate-100">
            <div
              className="md:flex md:justify-between md:items-center sm:px-10 px-4 py-6"
              style={{ backgroundColor: primaryColor }}
            >
              <div className="text-white">
                <div className="text-2xl font-[800] leading-tight">
                  {t("admin.appearance.subscribe")}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  required
                  placeholder={t("admin.appearance.subPlaceholder")}
                  className="text-gray-800 sm:w-72 w-full py-2 rounded px-3 focus:outline-none"
                />
                <button
                  type="button"
                  style={{ backgroundColor: accentColor }}
                  className="px-5 py-2 rounded-md font-[800] text-white"
                >
                  {t("other.submit")}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
              <div className="text-center sm:text-left">
                {footerLogoUrl ? (
                  <img
                    src={footerLogoUrl}
                    alt="footer-logo"
                    className="h-[48px] w-auto mx-auto sm:mx-0"
                  />
                ) : null}
                <p className="text-white/80 mt-3 text-[13px]">
                  {footerDescription}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-[14px] mb-3">{t("dashboard.company")}</h3>
                <div className="space-y-2">
                  {previewLinks.company.map((l, idx) => (
                    <div key={idx} className="text-gray-400 text-[13px]">
                      {l.name}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-[14px] mb-3">{t("dashboard.shop")}</h3>
                <div className="space-y-2">
                  {previewLinks.shop.map((l, idx) => (
                    <div key={idx} className="text-gray-400 text-[13px]">
                      {l.name}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-[14px] mb-3">{t("dashboard.support")}</h3>
                <div className="space-y-2">
                  {previewLinks.support.map((l, idx) => (
                    <div key={idx} className="text-gray-400 text-[13px]">
                      {l.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/10 text-gray-400 text-[12px] flex flex-col sm:flex-row justify-between gap-3">
              <div>{footerCopyright}</div>
              <div>{footerTermsText}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteAppearance;
