/** Paths and display helpers for the 99 names. Client-safe: no dictionaries. */

import { bareArabic } from "./arabic";
import type { Locale } from "./locales";
import type { DivineName } from "./names";
import { TOOL_PATHS } from "./tools";

export const NAMES_PATH = TOOL_PATHS.names;

export const namePath = (slug: string) => `${NAMES_PATH}/${slug}`;

/** The name in the reader's own script: "Ar-Rahman" / "الرَّحْمَنُ".
 *
 * An Arabic page headed "Ar-Rahman" in Latin letters is both ugly and
 * unsearchable — Arabic readers type الرحمن, not the transliteration. */
export function nameTitleWord(locale: Locale, name: DivineName): string {
  // Undecorated on Arabic pages: nobody types الْفَتَّاحُ into a search box —
  // they type الفتاح — and the harakat belong on the ornamental display of
  // the name, not in a <title>.
  return locale === "ar" ? bareArabic(name.arabic) : name.transliteration;
}

/** The short gloss in the reader's language. */
export function nameMeaning(locale: Locale, name: DivineName): string {
  if (locale === "ar") return name.meaningAr;
  if (locale === "fr") return name.meaningFr;
  if (locale === "id") return name.meaningId;
  if (locale === "es") return name.meaningEs;
  return name.meaning;
}
