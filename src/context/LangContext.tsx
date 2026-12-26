import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLang = 'ar' | 'en';

interface LangContextValue {
  lang: AppLang;
  isEn: boolean;
  dir: 'rtl' | 'ltr';
  setLang: (next: AppLang) => void;
  toggleLang: () => void;
  t: (ar: string, en: string) => string;
}

const STORAGE_KEY = 'genius_lang_v1';

const LangContext = createContext<LangContextValue>({
  lang: 'ar',
  isEn: false,
  dir: 'rtl',
  setLang: () => {},
  toggleLang: () => {},
  t: (ar: string) => ar,
});

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  useEffect(() => {
    const dir = lang === 'en' ? 'ltr' : 'rtl';
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = (next: AppLang) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const t = (ar: string, en: string) => (lang === 'en' ? en : ar);

  return (
    <LangContext.Provider
      value={{
        lang,
        isEn: lang === 'en',
        dir: lang === 'en' ? 'ltr' : 'rtl',
        setLang,
        toggleLang,
        t,
      }}
    >
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
