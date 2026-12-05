/** The tool registry — paths and categories. Client-safe: no dictionaries. */

import type { Dict } from "./locales";

/** Every tool the site ships, keyed exactly like `Dict["tools"]` and
 * `Dict["home"]["toolCards"]`. Because the map is `Record<ToolKey, string>`,
 * adding a tool to the dictionaries without registering its path here (or
 * vice versa) is a compile error, not a runtime surprise. */
export type ToolKey = keyof Dict["tools"];

export const TOOL_PATHS: Record<ToolKey, string> = {
  prayer: "/prayer-times",
  calendar: "/hijri-calendar",
  ramadan: "/ramadan-countdown",
  converter: "/date-converter",
  qibla: "/qibla",
  mosque: "/mosque-finder",
  quran: "/quran",
  tafseer: "/tafseer",
  ayahFinder: "/ayah-finder",
  hadith: "/hadith",
  names: "/names-of-allah",
  hisnul: "/hisnul-muslim",
  zakat: "/zakat",
  inheritance: "/inheritance",
  age: "/hijri-age",
  cards: "/quran-cards",
  stamp: "/date-stamp",
  khatam: "/quran-planner",
  tasbeeh: "/tasbeeh",
  umrah: "/umrah",
};

/** The 20 tools grouped into the 5 categories used across the site — the home
 * directory and the footer both read from this one source. Group order matches
 * d.home.categories, so index i lines up with categories[i]. */
export const TOOL_CATEGORIES: { key: ToolKey; icon: string }[][] = [
  [
    { key: "prayer", icon: "ph:mosque" },
    { key: "calendar", icon: "ph:calendar-dots" },
    { key: "ramadan", icon: "ph:moon-stars" },
    { key: "converter", icon: "ph:arrows-left-right" },
    { key: "tasbeeh", icon: "ph:fingerprint" },
  ],
  [
    { key: "qibla", icon: "ph:compass" },
    { key: "mosque", icon: "ph:map-pin-area" },
  ],
  [
    { key: "quran", icon: "ph:book-open-text" },
    { key: "tafseer", icon: "ph:scroll" },
    { key: "ayahFinder", icon: "ph:microphone" },
    { key: "hadith", icon: "ph:book-bookmark" },
    { key: "names", icon: "ph:sparkle" },
    { key: "hisnul", icon: "ph:hands-praying" },
    { key: "khatam", icon: "ph:calendar-check" },
    { key: "umrah", icon: "ph:cube" },
  ],
  [
    { key: "zakat", icon: "ph:coins" },
    { key: "inheritance", icon: "ph:tree-structure" },
    { key: "age", icon: "ph:hourglass-medium" },
  ],
  [
    { key: "cards", icon: "ph:paint-brush" },
    { key: "stamp", icon: "ph:stamp" },
  ],
];

export const ABOUT_PATH = "/about";
