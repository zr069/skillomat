"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "de" | "en" | "fr" | "it" | "es" | "nl" | "pl" | "sv";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  mounted: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const validLanguages: Language[] = ["de", "en", "fr", "it", "es", "nl", "pl", "sv"];

function detectLanguage(): Language {
  if (typeof window === "undefined") return "de";

  // Check saved preference first
  const saved = localStorage.getItem("skiller1-lang");
  if (saved && validLanguages.includes(saved as Language)) {
    return saved as Language;
  }

  // Auto-detect from browser
  const browserLang = navigator.language?.toLowerCase();

  if (browserLang?.startsWith("de")) return "de";
  // Belgium (nl-BE) defaults to French
  if (browserLang?.startsWith("fr") || browserLang === "nl-be") return "fr";
  if (browserLang?.startsWith("it")) return "it";
  if (browserLang?.startsWith("es")) return "es";
  if (browserLang?.startsWith("nl")) return "nl";
  if (browserLang?.startsWith("pl")) return "pl";
  if (browserLang?.startsWith("sv")) return "sv";

  // Default fallback
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("de");
  const [mounted, setMounted] = useState(false);

  // Load saved language or detect from browser on mount
  useEffect(() => {
    const detectedLang = detectLanguage();
    setLangState(detectedLang);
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
