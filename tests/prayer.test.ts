/** Prayer-time defaults per country, checked against published timetables. */

import assert from "node:assert/strict";
import { test } from "node:test";
import { dayTimes, formatTime, settingsForCountry } from "../lib/prayer-calc.ts";
import { placeLocales } from "../lib/place-index.ts";

const DAY = new Date(2026, 11, 5);

test("South Asia defaults to Hanafi Asr, later than the standard time", () => {
  const karachi = { lat: 24.86, lng: 67.0 };
  const hanafi = settingsForCountry("PK");
  assert.equal(hanafi.asr, "hanafi");
  const late = dayTimes(karachi, DAY, hanafi).asr.getTime();
  const early = dayTimes(karachi, DAY, { ...hanafi, asr: "standard" }).asr.getTime();
  const minutes = (late - early) / 60_000;
  assert.ok(minutes > 30 && minutes < 80, `Hanafi Asr ${minutes} min later`);
});

test("Morocco uses the Habous 19° Fajr (Casablanca, 5 Dec 2026)", () => {
  const settings = settingsForCountry("MA");
  assert.equal(settings.method, "Morocco");
  const fajr = dayTimes({ lat: 33.59, lng: -7.62 }, DAY, settings).fajr;
  // 19° Fajr is 05:47Z, which is 06:47 in Morocco: outside Ramadan the country
  // runs on UTC+1, and IANA 2026e restores +01 on 22 March 2026.
  // Assert the instant the calculator returns, then render it at a fixed +01
  // zone, so the host's time-zone database cannot decide whether this passes.
  // Node 22.23.5 with ICU 78.3 reports +00 for Africa/Casablanca on this date,
  // which contradicts the rules it ships, and that is what turned CI red.
  assert.equal(fajr.toISOString(), "2026-12-05T05:47:00.000Z");
  assert.equal(formatTime(fajr, "Etc/GMT-1"), "06:47");
});

test("Indonesia uses the Kemenag 20° Fajr (Jakarta)", () => {
  const settings = settingsForCountry("ID");
  const fajr = formatTime(dayTimes({ lat: -6.2, lng: 106.85 }, DAY, settings).fajr, "Asia/Jakarta");
  assert.equal(fajr, "04:05");
});

test("an unknown country falls back to Muslim World League, standard Asr", () => {
  assert.deepEqual(settingsForCountry("ZZ"), { method: "MuslimWorldLeague", asr: "standard" });
});

test("polar summer never yields an invalid time (Tromsø, June)", () => {
  const times = dayTimes({ lat: 69.65, lng: 18.96 }, new Date(2026, 5, 21), settingsForCountry("NO"));
  for (const key of ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const) {
    assert.ok(!Number.isNaN(times[key].getTime()), `${key} is a real time`);
  }
});

test("place pages are indexed in English plus the languages spoken there", () => {
  assert.deepEqual(placeLocales("MA"), ["en", "ar", "fr"]);
  assert.deepEqual(placeLocales("ID"), ["en", "id"]);
  assert.deepEqual(placeLocales("JP"), ["en"]);
});
