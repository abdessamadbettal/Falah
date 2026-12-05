/** Which prayer-times place pages are offered to search engines, and in
 * which languages. Pure data and pure functions — no disk, no React — so the
 * policy can be read, reviewed and tuned in one place.
 *
 * Every country and city keeps its page in every locale, so a reader can
 * always reach their own town. Only the subset below is indexed; the rest
 * render with `noindex, follow` and stay out of the sitemap and of hreflang.
 *
 * Why so strict: in September 2026 Google demoted the whole domain while it
 * published ~40,000 near-identical templated place pages (a timetable with a
 * different name on it, in five languages). Google judges a site on the set
 * it chooses to index. A few hundred places people really search for, each
 * in the languages they search in, is worth more than ten thousand that
 * nobody asked for. Grow this list only when Search Console shows demand. */

import type { Locale } from "./locales";

/** Countries where people search for prayer times: OIC members, plus
 * countries with a large Muslim minority or diaspora. ISO 3166-1 alpha-2. */
const MUSLIM_MAJORITY = new Set(
  ("AF AL AZ BD BF BH BJ BN CI CM DJ DZ EG GA GM GN GW GY ID IQ IR JO KG KM KW " +
    "KZ LB LY MA ML MR MV MY MZ NE NG OM PK PS QA SA SD SL SN SO SR SY TD TG TJ " +
    "TM TN TR UG UZ XK YE AE")
    .split(" "),
);
const MUSLIM_MINORITY = new Set(
  ("AT AU BA BE CA CH DE DK ER ES ET FR GB IE IN IT KE LK ME MK MU NL NO NZ PH " +
    "RU SE SG TH TZ US ZA")
    .split(" "),
);

export const isFocusCountry = (cc: string) => MUSLIM_MAJORITY.has(cc) || MUSLIM_MINORITY.has(cc);

/** Outside the focus countries, only a capital-sized city (where Muslim
 * travellers do search "prayer times Tokyo") gets an indexed page. */
export const TRAVEL_CITY_POPULATION = 1_000_000;
/** Inside them, any city this big that is not a district of a bigger one. */
export const FOCUS_CITY_POPULATION = 300_000;
/** Closer than this to a bigger indexed city, the timetable differs by a
 * minute at most: it is the same page with a different name on it. */
export const SAME_PLACE_KM = 20;

/** The non-English languages people in each country search in. English is
 * always indexed: it is the x-default and the diaspora's common language. */
const SEARCH_LANGUAGES: Partial<Record<Exclude<Locale, "en">, ReadonlySet<string>>> = {
  ar: new Set(
    "AE BH DJ DZ EG IQ JO KM KW LB LY MA MR OM PS QA SA SD SO SY TD TN YE".split(" "),
  ),
  fr: new Set(
    ("BE BF BI BJ CA CD CF CG CH CI CM DJ DZ FR GA GN HT KM LU MA MC MG ML MR MU " +
      "NE RW SC SN TD TG TN")
      .split(" "),
  ),
  id: new Set(["ID"]),
  es: new Set(
    "AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE".split(" "),
  ),
};

/** The locales a place page in country `cc` is indexed in, English first. */
export function placeLocales(cc: string): Locale[] {
  const extra = (Object.keys(SEARCH_LANGUAGES) as Exclude<Locale, "en">[]).filter((l) =>
    SEARCH_LANGUAGES[l]?.has(cc),
  );
  return ["en", ...extra];
}
