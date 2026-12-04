import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import en from "../locales/en.json";
import zh from "../locales/zh.json";

const STORAGE_KEY = "zedshop-locale";

const dictionaries = { en, zh };

const LanguageContext = createContext(null);

function getByPath(obj, path) {
  return path.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const [locale, setLocaleState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "zh" || saved === "en") return saved;
    } catch (_) {
      /* ignore */
    }
    return "en";
  });

  const setLocale = useCallback((next) => {
    const v = next === "zh" ? "zh" : "en";
    setLocaleState(v);
    try {
      localStorage.setItem(STORAGE_KEY, v);
    } catch (_) {
      /* ignore */
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "zh" : "en");
  }, [locale, setLocale]);

  const t = useCallback(
    (key, vars) => {
      const dict = dictionaries[locale] || dictionaries.en;
      let s = getByPath(dict, key);
      if (s === undefined) {
        s = getByPath(dictionaries.en, key);
      }
      if (typeof s !== "string") return key;
      if (vars && typeof s === "string") {
        Object.keys(vars).forEach((k) => {
          s = s.replace(new RegExp(`{{\\s*${k}\\s*}}`, "g"), String(vars[k]));
        });
      }
      return s;
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, toggleLocale, t }),
    [locale, setLocale, toggleLocale, t],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
