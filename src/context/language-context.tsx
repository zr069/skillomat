"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "de" | "en";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  mounted: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("de");
  const [mounted, setMounted] = useState(false);

  // Load saved language or detect from browser on mount
  useEffect(() => {
    const saved = localStorage.getItem("skiller1-lang") as Language | null;
    if (saved && (saved === "de" || saved === "en")) {
      setLangState(saved);
    } else {
      const browserLang = navigator.language?.split("-")[0];
      setLangState(browserLang === "de" ? "de" : "en");
    }
    setMounted(true);
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem("skiller1-lang", newLang);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, mounted }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLang must be used within a LanguageProvider");
  }
  return context;
}
