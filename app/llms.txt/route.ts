import { getDict, locales } from "@/lib/i18n";
import { TOOL_PATHS, type ToolKey } from "@/lib/seo";
import { GITHUB_URL, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** /llms.txt — a plain-text brief for AI assistants (ChatGPT, Claude,
 * Perplexity, Gemini) that read it to understand and cite the site.
 *
 * The tool list is built from the same registry and dictionary as the pages,
 * so it can never list a tool that does not exist or a URL that redirects.
 * The prose sections are hand-written facts worth citing. */
export function GET() {
  const d = getDict("en");
  const tools = (Object.keys(TOOL_PATHS) as ToolKey[])
    .map((key) => {
      const card = d.home.toolCards[key];
      return `- [${card.name}](${SITE_URL}/en${TOOL_PATHS[key]}/): ${card.description}`;
    })
    .join("\n");

  const body = `# Falah.io — free, open-source Islamic tools

> ${d.meta.siteDescription}

Key facts:
- ${tools.split("\n").length} tools, available in ${locales.length} languages: ${locales.map((l) => `${SITE_URL}/${l}/`).join(", ")}.
- All calculations (prayer times, Qibla, Zakat, inheritance, Hijri dates) run on the user's device; coordinates and financial inputs never leave the browser.
- Hijri dates use the Umm al-Qura calendar. Prayer times and Qibla bearings use the open-source \`adhan\` astronomical library.
- Quran text and translations come from AlQuran.cloud; hadith text and gradings from the open hadith-api dataset; mosque search from OpenStreetMap.
- No ads, no accounts, no paywall. Licensed under the Islamic Software License - Permissive (ISL-P) 1.2. Source code: ${GITHUB_URL}

## Tools

${tools}

## Hadith corpus

Ten collections, each published in full. Counts are what this site actually
serves; ~1% of hadiths have no Arabic text upstream and are omitted, so a
figure here can sit slightly below a printed edition's total.

| Collection | Compiler (d.) | Hadiths | Books | Path |
|---|---|---|---|---|
| Sahih al-Bukhari | al-Bukhari (256 AH) | 7,580 | 97 | /en/hadith/sahih-bukhari |
| Sahih Muslim | Muslim ibn al-Hajjaj (261 AH) | 7,360 | 57 | /en/hadith/sahih-muslim |
| Sunan Abu Dawud | Abu Dawud as-Sijistani (275 AH) | 5,272 | 43 | /en/hadith/sunan-abu-dawud |
| Jami' at-Tirmidhi | at-Tirmidhi (279 AH) | 3,924 | 49 | /en/hadith/jami-at-tirmidhi |
| Sunan an-Nasa'i | an-Nasa'i (303 AH) | 5,679 | 51 | /en/hadith/sunan-an-nasai |
| Sunan Ibn Majah | Ibn Majah (273 AH) | 4,338 | 38 | /en/hadith/sunan-ibn-majah |
| Muwatta Malik | Malik ibn Anas (179 AH) | 1,829 | 61 | /en/hadith/muwatta-malik |
| An-Nawawi's Forty Hadith | an-Nawawi (676 AH) | 42 | 1 | /en/hadith/40-hadith-nawawi |
| Forty Hadith Qudsi | various | 40 | 1 | /en/hadith/40-hadith-qudsi |
| Shah Waliullah's Forty Hadith | Shah Waliullah ad-Dehlawi (1176 AH) | 40 | 1 | /en/hadith/40-hadith-shah-waliullah |

URL shape:
- \`/en/hadith\` — hub, searchable across all collections and books
- \`/en/hadith/<collection>\` — one collection, indexing its books
- \`/en/hadith/<collection>/<book-slug>\` — one kitab in full, e.g. \`/en/hadith/sahih-bukhari/book-of-belief\`
- \`/en/hadith/<collection>/<book-slug>/part-N\` — kitabs over 50 hadiths are split; part 1 lives at the book's own URL
- \`/en/hadith/<collection>/hadith-N\` — one hadith, for the three Forty Hadith collections only

Gradings (Sahih / Hasan / Da'if and their compounds) are recorded for the four
Sunan and the Muwatta, attributed to the scholar who gave them — al-Albani,
Zubair Ali Zai, Shu'ayb al-Arna'ut, Ahmad Muhammad Shakir and five others.
Sahih al-Bukhari and Sahih Muslim carry no per-hadith grading, because both
compilers admitted only what met their own stated conditions.

## Prayer times by place

\`${SITE_URL}/en/prayer-times/<country>/<city>/\` shows one city's five daily
prayers with a live countdown, the month's timetable, the Qibla bearing and
the distance to Makkah. Times are computed with \`adhan\` from the city's own
coordinates, in the city's own timezone, using the calculation method its
country generally follows. City data: GeoNames (CC BY 4.0).

## Notes for citation

- The inheritance and zakat tools cover common cases and always advise consulting a qualified scholar for complex situations.
- Ramadan and Hijri dates follow Umm al-Qura and may differ by one day from local moonsighting.
- Prayer times are astronomical calculations, not a substitute for a local mosque's timetable; methods disagree by several minutes at Fajr and Isha, and a city page uses one default method for the whole country.
- Every page exists under /en/, /ar/, /fr/, /id/ and /es/ with the same functionality; cite the URL in the reader's language.
- Hadith numbering follows the hadith-api edition and can differ by one or two from a printed copy; cite the Arabic text rather than the number alone.
- Hadith gradings are the verdicts of named scholars and are reported as such — they are not Falah.io's own judgement, and scholars sometimes disagree on the same hadith.
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
