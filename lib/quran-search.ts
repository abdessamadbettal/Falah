/** Search over the full Quran for the Ayah Finder tool.
 *
 * Plain client-safe module: no JSX, no hooks, no "use client" — it is only
 * imported by the tool's client component, and the index fetch only ever runs
 * from effects after mount. The scoring is deliberately simple: fold query and
 * ayah text to the same bare Arabic, count how many query tokens appear, and
 * nudge exact phrases up. Good enough to rank "بسم الله" over a scattered
 * match, and cheap enough to run on every keystroke because the 6,236 rows
 * are normalized once at first load.
 *
 * The index rows come from scripts/build-quran-search-index.mjs and keep the
 * raw Uthmani text — BOM, tatweel and harakat are stripped here at match
 * time, so display code can keep showing the decorated text.
 *
 * Each hit also carries its surah's SurahMeta — resolved once at load from
 * lib/quran-meta.ts (a pure-data module, so this stays client-safe) — letting
 * the client render card labels (translit + Arabic) and the
 * /quran/surah/<slug>#ayah-<a-1> deep link straight from the result. */

import { NOISE, quranSearchKey, quranWordForms } from "./arabic";
import { surahByNumber, type SurahMeta } from "./quran-meta";

export type SearchRow = {
  /** Global ayah number, 1–6236. */
  n: number;
  /** Surah number, 1–114. */
  s: number;
  /** Ayah number within the surah. */
  a: number;
  /** Raw Uthmani text, exactly as written to the index. */
  t: string;
};

export type SearchHit = {
  row: SearchRow;
  /** 0–1: fraction of query tokens matched, plus a capped phrase bonus. */
  confidence: number;
  /** The surah this ayah belongs to — for card labels (translit/arabic) and
   * the /quran/surah/<slug>#ayah-<a-1> deep link. Resolved once at load. */
  surah: SurahMeta;
};

/** Bump for rows containing the whole query as a phrase. Capped at 1.0 so it
 * never outranks an all-tokens match, only separates it from a scattered one. */
const PHRASE_BONUS = 0.15;

type PreparedRow = {
  row: SearchRow;
  /** quranWordForms of each ayah word, in order — for the phrase check. */
  words: string[][];
  /** Every single-word form in `words`, for O(1) containment checks. */
  tokens: Set<string>;
};

/** One fetch, shared by every caller. Rebuilt if it rejects so a transient
 * network error doesn't poison the module for the tab's whole lifetime. */
let indexCache: Promise<PreparedRow[]> | null = null;

/** Fold an ayah into the per-word forms a typed query is compared against.
 * The rasm spells many words differently from how they are typed (العلمين,
 * الصلوة, إبرهم, ءامنوا, يأيها), so each word keeps every typed spelling it
 * can stand for — see quranWordForms. */
function prepare(row: SearchRow, seen: Map<string, string[]>): PreparedRow {
  const words: string[][] = [];
  for (const word of row.t.replace(NOISE, "").trim().split(/\s+/)) {
    let forms = seen.get(word);
    if (!forms) seen.set(word, (forms = quranWordForms(word)));
    if (forms.length) words.push(forms);
  }
  const tokens = new Set<string>();
  for (const forms of words) for (const form of forms) for (const token of form.split(" ")) tokens.add(token);
  return { row, words, tokens };
}

/** Do the query words appear as a run of ayah words starting at word `w`?
 * A two-word form (يا أيها) has to match two query words in a row. */
function phraseAt(words: string[][], w: number, query: string[], q: number): boolean {
  if (q === query.length) return true;
  if (w === words.length) return false;
  for (const form of words[w]) {
    const parts = form.split(" ");
    if (parts.every((part, i) => query[q + i] === part) && phraseAt(words, w + 1, query, q + parts.length)) {
      return true;
    }
  }
  return false;
}

function hasPhrase(words: string[][], query: string[]): boolean {
  for (let w = 0; w < words.length; w++) if (phraseAt(words, w, query, 0)) return true;
  return false;
}

function loadIndex(): Promise<PreparedRow[]> {
  return (indexCache ??= fetch("/quran-search-index.json")
    .then((res) => {
      if (!res.ok) throw new Error(`quran-search: HTTP ${res.status}`);
      return res.json() as Promise<SearchRow[]>;
    })
    .then((rows) => {
      // About 19,000 distinct words across the 6,236 ayahs: fold each once.
      const seen = new Map<string, string[]>();
      return rows.map((row) => prepare(row, seen));
    })
    .catch((err) => {
      indexCache = null;
      throw err;
    }));
}

/** Rank the top `k` ayahs for a query. Async only because the index may still
 * be loading; the client component debounces keystrokes and awaits this. */
export async function searchAyahs(query: string, k = 8): Promise<SearchHit[]> {
  const normalized = quranSearchKey(query);
  if (!normalized) return [];

  const queryTokens = normalized.split(" ");
  const total = queryTokens.length;

  const hits: SearchHit[] = [];
  for (const { row, words, tokens } of await loadIndex()) {
    let matched = 0;
    for (const token of queryTokens) {
      if (tokens.has(token)) matched += 1;
    }
    if (!matched) continue;

    let confidence = matched / total;
    if (matched === total && hasPhrase(words, queryTokens)) confidence = Math.min(1, confidence + PHRASE_BONUS);
    const surah = surahByNumber(row.s);
    if (!surah) throw new Error(`quran-search: no surah ${row.s}`);
    hits.push({ row, confidence, surah });
  }

  hits.sort((a, b) => b.confidence - a.confidence || a.row.n - b.row.n);
  return hits.slice(0, k);
}
