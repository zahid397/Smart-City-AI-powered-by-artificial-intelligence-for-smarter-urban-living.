import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import en from "./en.json";
import bn from "./bn.json";
import hi from "./hi.json";
import ur from "./ur.json";

export type Language = "en" | "bn" | "hi" | "ur";

const dictionaries: Record<Language, Record<string, string>> = { en, bn, hi, ur };

const STORAGE_KEY = "smartlife_language_v1";

interface LanguageState {
  language: Language;
  setLanguage: (l: Language) => void;
  t: (key: string, fallback?: string) => string;
  dir: "ltr" | "rtl";
}

const LanguageContext = createContext<LanguageState | null>(null);

function detectInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored && ["en", "bn", "hi", "ur"].includes(stored)) return stored;
  } catch {
    /* noop */
  }
  if (typeof navigator !== "undefined") {
    const lang = (navigator.language || "").toLowerCase();
    if (lang.startsWith("bn")) return "bn";
    if (lang.startsWith("hi")) return "hi";
    if (lang.startsWith("ur")) return "ur";
  }
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => detectInitialLanguage());
  const dir: "ltr" | "rtl" = language === "ur" ? "rtl" : "ltr";

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* noop */
    }
    document.documentElement.setAttribute("lang", language);
    document.documentElement.setAttribute("dir", dir);
  }, [language, dir]);

  const setLanguage = useCallback((l: Language) => setLanguageState(l), []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      const dict = dictionaries[language] || dictionaries.en;
      return dict[key] ?? dictionaries.en[key] ?? fallback ?? key;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}

export function useT() {
  return useLanguage().t;
}
