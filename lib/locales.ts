/** Locale helpers that are safe to import anywhere, including client
 * components. Deliberately free of the dictionaries: importing those here
 * would ship every language's text to every visitor. Server code reads the
 * dictionaries through `getDict` in lib/i18n.ts; client components through
 * `useDict()` in components/locale.tsx, which loads only the active one. */

import type { en } from "@/locales/en";

export const locales = ["en", "ar", "fr", "id", "es"] as const;
export type Locale = (typeof locales)[number];
export type Dict = typeof en;

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function dirFor(locale: string): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Every locale lives under its own prefix (/en, /ar); the bare root "/"
 * only redirects to the visitor's language. One rule, no special cases. */
export function localePath(locale: Locale, path = ""): string {
  return `/${locale}${path}`;
}
