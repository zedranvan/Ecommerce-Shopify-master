import { useEffect, useState } from "react";

const SITE_APPEARANCE_STORAGE_KEY = "site_appearance";

export const getSiteAppearance = () => {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SITE_APPEARANCE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    return {};
  }
};

export const useSiteAppearance = () => {
  const [appearance, setAppearance] = useState(getSiteAppearance());

  useEffect(() => {
    const handler = () => setAppearance(getSiteAppearance());
    window.addEventListener("siteAppearanceUpdated", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("siteAppearanceUpdated", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  return appearance;
};

export const setSiteAppearance = (appearance) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SITE_APPEARANCE_STORAGE_KEY,
      JSON.stringify(appearance || {}),
    );
  } catch (e) {
    // Ignore localStorage quota or serialization errors.
  }
};

export const resetSiteAppearance = () => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SITE_APPEARANCE_STORAGE_KEY);
  } catch (e) {
    // Ignore.
  }
};

