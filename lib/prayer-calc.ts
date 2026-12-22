/** The prayer-time calculation shared by the interactive tool and the ~7,900
 * prerendered place pages.
 *
 * One module on purpose: the times baked into a city's HTML and the times the
 * live countdown ticks through have to agree to the minute, or the page
 * contradicts itself in front of both the reader and the crawler.
 *
 * Safe to import from a client component — nothing here touches the filesystem. */

import {
  CalculationMethod,
  type CalculationParameters,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PolarCircleResolution,
  PrayerTimes,
  Qibla,
} from "adhan";
import { omanTimes } from "./prayer-oman.ts";

/** `satisfies`, not an annotation: the keys have to stay a literal union so
 * they line up with `Dict["tools"]["prayer"]["methods"]`. Adding a method
 * here without naming it in all three dictionaries is then a type error
 * rather than an `undefined` in a <select>. */
export const METHOD_FNS = {
  MuslimWorldLeague: CalculationMethod.MuslimWorldLeague,
  UmmAlQura: CalculationMethod.UmmAlQura,
  Egyptian: CalculationMethod.Egyptian,
  Karachi: CalculationMethod.Karachi,
  NorthAmerica: CalculationMethod.NorthAmerica,
  MoonsightingCommittee: CalculationMethod.MoonsightingCommittee,
  Dubai: CalculationMethod.Dubai,
  Kuwait: CalculationMethod.Kuwait,
  Qatar: CalculationMethod.Qatar,
  Singapore: CalculationMethod.Singapore,
  Turkey: CalculationMethod.Turkey,
  /** Ministry of Habous and Islamic Affairs: Fajr 19°, Isha 17°. adhan has
   * no preset, and Muslim World League's 18° puts Fajr ~5 minutes late. */
  Morocco: () => {
    const params = CalculationMethod.Other();
    params.fajrAngle = 19;
    params.ishaAngle = 17;
    return params;
  },
  /** Ministry of Awqaf and Religious Affairs: Fajr and Isha 18°, with Dhuhr,
   * Asr and Maghrib published 5 minutes after the computed time. Muslim World
   * League put Isha and those three ~5 minutes early. Near the places the
   * Ministry lists, `dayTimes` uses its exact timetable from prayer-oman.ts. */
  Oman: () => {
    const params = CalculationMethod.Other();
    params.fajrAngle = 18;
    params.ishaAngle = 18;
    params.adjustments = { ...params.adjustments, dhuhr: 5, asr: 5, maghrib: 5 };
    return params;
  },
  /** Institute of Geophysics, University of Tehran (Fajr 17.7°, Isha 14°,
   * Maghrib at 4.5°) — the Ja'fari timetable followed in Iran. */
  Tehran: CalculationMethod.Tehran,
} satisfies Record<string, () => CalculationParameters>;

export type MethodKey = keyof typeof METHOD_FNS;

export const METHOD_KEYS = Object.keys(METHOD_FNS) as MethodKey[];

export const isMethodKey = (value: unknown): value is MethodKey =>
  typeof value === "string" && value in METHOD_FNS;

/** How Asr is reckoned: when an object's shadow equals its length (the
 * Shafi'i, Maliki and Hanbali position) or twice its length (Hanafi). */
export type AsrRule = "standard" | "hanafi";
export const ASR_RULES: readonly AsrRule[] = ["standard", "hanafi"];
export const isAsrRule = (value: unknown): value is AsrRule =>
  value === "standard" || value === "hanafi";

/** Everything that decides a timetable besides the place and the day. */
export type PrayerSettings = { method: MethodKey; asr: AsrRule };

/** The authority most mosques in each country follow. Unlisted countries get
 * Muslim World League, the most widely used default worldwide. */
const METHOD_BY_COUNTRY: Record<string, MethodKey> = {
  SA: "UmmAlQura", YE: "UmmAlQura",
  AE: "Dubai", QA: "Qatar", KW: "Kuwait",
  EG: "Egyptian", SD: "Egyptian", LY: "Egyptian", SY: "Egyptian", LB: "Egyptian", IQ: "Egyptian",
  MA: "Morocco",
  OM: "Oman",
  TR: "Turkey",
  IR: "Tehran",
  PK: "Karachi", IN: "Karachi", BD: "Karachi", AF: "Karachi",
  US: "NorthAmerica", CA: "NorthAmerica",
  GB: "MoonsightingCommittee",
  MY: "Singapore", SG: "Singapore", BN: "Singapore", ID: "Singapore",
};

/** Where the Hanafi school predominates, Asr is prayed at the later time.
 * Getting this wrong puts Asr 45–70 minutes early for most of South Asia. */
const HANAFI_ASR = new Set(["PK", "IN", "BD", "AF", "UZ", "TJ", "KG", "KZ", "TM"]);

export const DEFAULT_SETTINGS: PrayerSettings = { method: "MuslimWorldLeague", asr: "standard" };

export function settingsForCountry(code?: string): PrayerSettings {
  const cc = (code ?? "").toUpperCase();
  return {
    method: METHOD_BY_COUNTRY[cc] ?? DEFAULT_SETTINGS.method,
    asr: HANAFI_ASR.has(cc) ? "hanafi" : "standard",
  };
}

export const PRAYER_ORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const;
export type PrayerKey = (typeof PRAYER_ORDER)[number];

/** The five daily prayers, without sunrise — which is a boundary, not a salah. */
export const SALAH_ORDER = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;

export const PRAYER_AR: Record<PrayerKey, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

/** The Kaaba, to six decimals — the fixed point every qibla bearing is measured to. */
export const MAKKAH = { lat: 21.422487, lng: 39.826206 };

/** Parameters for a method at a place.
 *
 * The two rules matter far more here than in the interactive tool. Above
 * ~48° the sun never dips far enough below the horizon in midsummer for a
 * true Fajr or Isha angle, and inside the polar circles it may not set at
 * all; left unresolved, adhan returns Invalid Date. On a page the visitor
 * drives that is a bad afternoon — baked into static HTML for Tromsø,
 * Murmansk and Anchorage it is a permanently broken page in the index. */
export function prayerParams(
  { method, asr }: PrayerSettings,
  coords: Coordinates,
): CalculationParameters {
  const params = METHOD_FNS[method]();
  params.madhab = asr === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HighLatitudeRule.recommended(coords);
  params.polarCircleResolution = PolarCircleResolution.AqrabBalad;
  return params;
}

export type Place = { lat: number; lng: number };

/** Prayer times for one calendar day at one place.
 *
 * `date` is read for its year/month/day only, so it must be a *local* Date —
 * `new Date(y, m, d)` round-trips those three fields whatever the machine's
 * timezone is, which is what keeps a build reproducible on a laptop in
 * Casablanca and a CI runner in UTC. The Dates that come back are absolute
 * instants; `formatTime` is what places them in a zone. */
export function dayTimes(place: Place, date: Date, settings: PrayerSettings): PrayerTimes {
  const coords = new Coordinates(place.lat, place.lng);
  const times = new PrayerTimes(coords, date, prayerParams(settings, coords));
  if (settings.method !== "Oman") return times;
  return Object.assign(times, omanTimes(place, date, settings.asr === "hanafi" ? 2 : 1));
}

/** The qibla bearing from a place, in degrees clockwise from true north. */
export function qiblaDegrees(place: Place): number {
  return Qibla(new Coordinates(place.lat, place.lng));
}

// ------------------------------------------------------------- formatting

const FORMATTERS = new Map<string, Intl.DateTimeFormat>();

/** "05:10" in the city's own zone, in Latin digits, on a 24-hour clock.
 *
 * Deliberately not locale-formatted. A prayer timetable is a column of
 * numbers to be scanned, the 24-hour form is unambiguous in every country
 * this ships to, and Arabic-Indic digits here would break the alignment that
 * makes the column readable. */
export function formatTime(at: Date, tz: string): string {
  if (Number.isNaN(at.getTime())) return "—";
  let fmt = FORMATTERS.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    FORMATTERS.set(tz, fmt);
  }
  return fmt.format(at);
}

const DATE_PARTS = new Map<string, Intl.DateTimeFormat>();

/** Today's date *in the given zone*, as "YYYY-MM-DD".
 *
 * A visitor in Los Angeles opening the Jakarta page at 10pm is looking at
 * tomorrow in Jakarta; taking the day from their own clock would show them
 * the wrong day's times. en-CA is ISO order by definition, which is why it
 * is the locale used here and nowhere else. */
export function isoDateIn(tz: string, at: Date = new Date()): string {
  let fmt = DATE_PARTS.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    DATE_PARTS.set(tz, fmt);
  }
  return fmt.format(at);
}

/** The same date as a local Date, ready for `dayTimes`. */
export function dateIn(tz: string, at: Date = new Date()): Date {
  const [year, month, day] = isoDateIn(tz, at).split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** "2026-08-03" for a local Date, without a timezone round-trip. */
export function isoOf(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Every day of the month `day` falls in, as local Dates. */
export function daysOfMonth(day: Date): Date[] {
  const year = day.getFullYear();
  const month = day.getMonth();
  const length = new Date(year, month + 1, 0).getDate();
  return Array.from({ length }, (_, i) => new Date(year, month, i + 1));
}
