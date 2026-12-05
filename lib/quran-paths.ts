/** URL shapes of the Quran reader. Client-safe: no dictionaries. */

import { TOOL_PATHS } from "./tools";

export const QURAN_PATH = TOOL_PATHS.quran;

export const surahPath = (slug: string) => `${QURAN_PATH}/surah/${slug}`;
export const juzPath = (n: number) => `${QURAN_PATH}/juz/${n}`;
export const hizbPath = (n: number) => `${QURAN_PATH}/hizb/${n}`;
export const mushafPath = (n: number) => `${QURAN_PATH}/page/${n}`;
