"use client";

import { dictionaries, localeTags } from "@/data/dictionary";
import type { Dictionary, Locale } from "@/types/content";
import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "mrairboy_lang";
const CHANGE_EVENT = "mrairboy-lang";

type LanguageContextValue = {
  locale: Locale;
  dictionary: Dictionary;
  setLocale: (locale: Locale) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "hi" || value === "te";
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSnapshot(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* storage can be blocked */
  }
  return "en";
}

function getServerSnapshot(): Locale {
  return "en";
}

function setLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const title = dictionaries[locale].meta.title;
    const apply = () => {
      document.documentElement.lang = localeTags[locale];
      if (document.title !== title) document.title = title;
    };
    apply();
    const titleNode = document.querySelector("title");
    if (!titleNode) return;
    const observer = new MutationObserver(apply);
    observer.observe(titleNode, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      dictionary: dictionaries[locale],
      setLocale,
    }),
    [locale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
