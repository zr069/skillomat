"use client";

import { createContext, useContext, useState, useEffect } from "react";

export type Language = "de" | "en" | "fr" | "it" | "es" | "nl" | "pl" | "sv";

interface LangContextType {
  lang: Language;
  changeLang: (l: Language) => void;
}

const LangContext = createContext<LangContextType>({
  lang: "de",
  changeLang: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>("de");

  useEffect(() => {
    const saved = localStorage.getItem("skiller1-lang");
    if (saved) {
      setLang(saved as Language);
      return;
    }
    const b = navigator.language?.toLowerCase();
    if (b?.startsWith("de")) setLang("de");
    else if (b?.startsWith("fr") || b === "nl-be") setLang("fr");
    else if (b?.startsWith("it")) setLang("it");
    else if (b?.startsWith("es")) setLang("es");
    else if (b?.startsWith("nl")) setLang("nl");
    else if (b?.startsWith("pl")) setLang("pl");
    else if (b?.startsWith("sv")) setLang("sv");
    else setLang("en");
  }, []);

  const changeLang = (l: Language) => {
    setLang(l);
    localStorage.setItem("skiller1-lang", l);
  };

  return (
    <LangContext.Provider value={{ lang, changeLang }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
