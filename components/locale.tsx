"use client";

import { MotionConfig } from "motion/react";
import { createContext, use, useContext } from "react";
import type { Dict, Locale } from "@/lib/locales";

/** One chunk per language: a reader of /ar/ downloads the Arabic strings and
 * nothing else. Importing lib/i18n here instead would put all five
 * dictionaries (~130 KB gzipped) in the JavaScript of every page. */
const LOADERS: Record<Locale, () => Promise<Dict>> = {
  en: () => import("@/locales/en").then((m) => m.en),
  ar: () => import("@/locales/ar").then((m) => m.ar),
  fr: () => import("@/locales/fr").then((m) => m.fr),
  id: () => import("@/locales/id").then((m) => m.id),
  es: () => import("@/locales/es").then((m) => m.es),
};

// `use()` needs the same promise on every render, so each is created once.
const loaded = new Map<Locale, Promise<Dict>>();
function load(locale: Locale): Promise<Dict> {
  let promise = loaded.get(locale);
  if (!promise) {
    promise = LOADERS[locale]();
    loaded.set(locale, promise);
  }
  return promise;
}

const LocaleContext = createContext<{ locale: Locale; dict: Dict } | null>(null);

/** The prerendered HTML already carries every string, so while the chunk
 * loads the reader sees the finished page; only hydration waits for it.
 *
 * Also the one place animation policy is set: `reducedMotion="user"` makes
 * every motion component honour the OS "reduce motion" setting (movement is
 * dropped, fades are kept), so no tool can forget to. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const dict = use(load(locale));
  return (
    <LocaleContext.Provider value={{ locale, dict }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LocaleContext.Provider>
  );
}

function useLocaleContext() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale/useDict must be used inside <LocaleProvider>.");
  return value;
}

export function useLocale(): Locale {
  return useLocaleContext().locale;
}

export function useDict(): Dict {
  return useLocaleContext().dict;
}
