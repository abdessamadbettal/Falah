/**
 * Downloads the Quran editions the prerendered routes are built from.
 *
 * Runs once as `prebuild`. `next build` fans out across ~11 worker
 * processes, and every one of them renders Quran routes —
 * without this step each worker would fetch the locale editions itself,
 * duplicating large downloads and risking API rate limits.
 *
 * Cached files are reused, so repeat builds do no network I/O at all. Delete
 * .quran-cache/ to force a refresh.
 */

import { mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API = "https://api.alquran.cloud/v1/quran";
const DIR = join(process.cwd(), ".quran-cache");

// The Arabic text, plus the translation each locale's dictionary asks for.
const EDITIONS = ["quran-uthmani", "en.sahih", "ar.muyassar", "fr.hamidullah", "id.indonesian", "es.cortes"];
const TOTAL_AYAHS = 6236;

/** Only what the integrity check reads; the payload is cached untouched. */
type QuranPayload = { data?: { surahs?: { ayahs: unknown[] }[] } };

async function fetchEdition(edition: string): Promise<QuranPayload> {
  const res = await fetch(`${API}/${edition}`);
  if (!res.ok) throw new Error(`${edition}: HTTP ${res.status}`);
  const json = (await res.json()) as QuranPayload | null;
  const count = json?.data?.surahs?.reduce((n, s) => n + s.ayahs.length, 0) ?? 0;
  if (!json || count !== TOTAL_AYAHS) {
    throw new Error(`${edition}: expected ${TOTAL_AYAHS} ayahs, got ${count}`);
  }
  return json;
}

await mkdir(DIR, { recursive: true });
const present = new Set(await readdir(DIR).catch(() => []));

for (const edition of EDITIONS) {
  const file = `${edition}.json`;
  if (present.has(file)) {
    console.log(`quran: ${edition} already cached`);
    continue;
  }
  process.stdout.write(`quran: fetching ${edition}… `);
  const json = await fetchEdition(edition);
  await writeFile(join(DIR, file), JSON.stringify(json));
  console.log("ok");
}
