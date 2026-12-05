/** The dictionaries, for server code. Client components must not import
 * this module (it bundles every language): use `useDict()` from
 * components/locale.tsx, and lib/locales.ts for the helpers. */

import { ar } from "@/locales/ar";
import { en } from "@/locales/en";
import { es } from "@/locales/es";
import { fr } from "@/locales/fr";
import { id } from "@/locales/id";
import { type Dict, isLocale, type Locale } from "./locales";

export * from "./locales";

const dicts: Record<Locale, Dict> = { en, ar, fr, id, es };

export function getDict(locale: string): Dict {
  return dicts[isLocale(locale) ? locale : "en"];
}
