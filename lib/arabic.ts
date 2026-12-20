/** Arabic text helpers shared by the reader and the prerendered routes.
 *
 * The character class matters more than it looks. Writing it with literal
 * glyphs — `[ؐ-ًؚ-ٰٟۖ-ۭ]` — reads as the range U+0610–U+064B, which swallows
 * every Arabic *letter* (U+0620–U+064A) along with the marks, so stripping
 * "بِسْمِ" returned an empty string instead of "بسم". Spelled out in escapes,
 * the ranges are unambiguous and only combining marks are removed. */

export const HARAKAT = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g;
/** Some ayah strings arrive with a byte-order mark or a tatweel. */
export const NOISE = /[\uFEFF\u0640]/g;

/** Undecorated Arabic: no harakat, no BOM — what a reader would type into a
 * search box, and what belongs in a meta description. */
export function bareArabic(text: string): string {
  return text.replace(NOISE, "").replace(HARAKAT, "").replace(/\s+/g, " ").trim();
}

/** Strip the invisible BOM without touching the vowel marks. */
export function cleanAyah(text: string): string {
  return text.replace(/\uFEFF/g, "");
}

/** Outside Al-Fatiha the Uthmani text prefixes the basmala to verse 1. Drop
 * it so it can be shown as its own ornamental line instead of being read
 * twice. */
export function stripLeadingBasmala(text: string): string {
  const words = cleanAyah(text).trim().split(/\s+/);
  return bareArabic(words[0] ?? "") === "بسم" ? words.slice(4).join(" ") : text;
}

/** Hamza on an alef — أ إ آ — and alef wasla ٱ: people type a bare ا for all
 * of them, and the source text is not consistent either. */
const SEATED_ALEF = /[\u0623\u0625\u0622\u0671]/g;

/** What a search box compares: bareArabic with the letters people type
 * interchangeably folded together — hamza on alef and ٱ as ا, ة as ه, ى as
 * ي. Fold both sides, so "انما الاعمال" finds "إِنَّمَا الأَعْمَالُ". */
export function foldArabic(text: string): string {
  return bareArabic(text).replace(SEATED_ALEF, "ا").replace(/\u0629/g, "\u0647").replace(/\u0649/g, "\u064A");
}

/** A hamza on a waw, on a yeh or on the line. Typists put it on any seat
 * (مسؤول / مسئول) and the Uthmani text often puts it where nobody types it
 * (أرءيتم, شىء), so Quran search leaves it out. */
const LOOSE_HAMZA = /[\u0621\u0624\u0626]/g;

/** foldArabic without loose hamzas and with runs of alef collapsed, so the
 * typed أأنتم, أإذا and قرآن meet the Uthmani ءأنتم, أءذا and قرءان. Query
 * words go through this; ayah words go through quranWordForms. */
export function quranSearchKey(text: string): string {
  return foldArabic(text).replace(LOOSE_HAMZA, "").replace(/ا+/g, "ا");
}

const LETTER = "[\\u0621-\\u064A\\u0671]";
/** Harakat and Quranic marks that can sit between two letters. */
const MARKS = "[\\u064B-\\u065F\\u06D6-\\u06ED]*";

/** Rasm spellings that differ from how the same word is typed. */
const MADD_ON_TATWEEL = new RegExp(`\\u0640${MARKS}\\u0654(?=${MARKS}\\u0627)`, "g");
const SMALL_WAW = new RegExp(`\\u06E5(?=${MARKS}${LETTER})`, "g");
const SMALL_YEH = new RegExp(`[\\u06E6\\u06E7](?=${MARKS}${LETTER})`, "g");
const SILENT_LETTER = new RegExp(`${LETTER}\\u06DF$`);
const SINGLE_LAM = /^((?:[\u0648\u0641\u0628\u0643][\u064B-\u0652]*)?\u0671)\u0644\u064E?\u0651/;
const CALL = /^((?:[\u0648\u0641]\u064E?)?)([\u064A\u0647])[\u064E\u0640]*\u0670\u0653?(.+)$/;

/** Every way a person might type one Uthmani word, as quranSearchKey keys.
 *
 * The rasm writes some letters small or not at all, and a typist may or may
 * not spell them out: العلمين / العالمين, هذا, الصلوة / الصلاة, إبرهم /
 * إبراهيم, الليل written with one lam. Each word gets the key with the small
 * letters left out, the key with them written in full, and the key without
 * a silent last letter (أولوا → أولو). A form that holds a space is a word
 * the rasm joins but people type as two — يأيها is typed يا أيها — so it
 * matches two query words in a row. */
export function quranWordForms(word: string): string[] {
  const w = word.replace(MADD_ON_TATWEEL, "");
  const spelled = w
    .replace(/\u0640[\u064B-\u0652]*\u0654/g, "\u0627")
    .replace(/\u0648\u0670/g, "\u0627")
    .replace(new RegExp(`\\u0649\\u0670(?=${MARKS}${LETTER})`, "g"), "\u0627")
    .replace(/\u0649\u0670/g, "\u0649")
    .replace(/\u0670/g, "\u0627")
    .replace(SMALL_WAW, "\u0648")
    .replace(SMALL_YEH, "\u064A")
    .replace(/(?<=\S)\u0621/g, "\u0627");

  const forms = new Set([quranSearchKey(w), quranSearchKey(spelled), quranSearchKey(w.replace(SILENT_LETTER, ""))]);
  if (SINGLE_LAM.test(w)) {
    // ٱلَّيْلِ, ٱلَّٰتِى: one lam written for the two that are typed.
    forms.add(quranSearchKey(w.replace(SINGLE_LAM, "$1\u0644\u0644")));
    forms.add(quranSearchKey(spelled.replace(SINGLE_LAM, "$1\u0644\u0644")));
  }

  // يَٰقَوْمِ, يَٰٓأَيُّهَا, هَٰٓأَنتُمْ: the call is typed as its own word.
  const call = CALL.exec(w);
  if (call && (call[2] === "\u064A" || /^[\u0623\u0624]/.test(call[3]))) {
    const head = quranSearchKey(call[1]) + quranSearchKey(call[2]) + "\u0627";
    forms.add(head);
    for (const rest of quranWordForms(call[3])) {
      forms.add(rest);
      forms.add(`${head} ${rest}`);
    }
  }
  forms.delete("");
  return [...forms];
}
