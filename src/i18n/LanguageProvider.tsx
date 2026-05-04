import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import en from "./en.json";
import bn from "./bn.json";

export type Language = "en" | "bn";

const dictionaries: Record<Language, Record<string, string>> = { en, bn };

const STORAGE_KEY = "smartlife_language_v1";

interface LanguageState {
  language: Language;
  setLanguage: (l: Language) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageState | null>(null);

function detectInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored === "en" || stored === "bn") return stored;
  } catch {
    /* noop */
  }
  // Auto-detect from browser
  if (typeof navigator !== "undefined") {
    const lang = (navigator.language || "").toLowerCase();
    if (lang.startsWith("bn")) return "bn";
  }
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => detectInitialLanguage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      /* noop */
    }
    document.documentElement.setAttribute("lang", language);
  }, [language]);

  const setLanguage = useCallback((l: Language) => setLanguageState(l), []);

  const t = useCallback(
    (key: string, fallback?: string) => {
      const dict = dictionaries[language] || dictionaries.en;
      return dict[key] ?? dictionaries.en[key] ?? fallback ?? key;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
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
