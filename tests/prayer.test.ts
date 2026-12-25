/** Prayer-time defaults per country, checked against published timetables. */

import assert from "node:assert/strict";
import { test } from "node:test";
import { PRAYER_ORDER, dayTimes, formatTime, settingsForCountry } from "../lib/prayer-calc.ts";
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

test("Oman matches the Ministry of Awqaf timetable (Muscat, Salalah, Sohar)", () => {
  const settings = settingsForCountry("OM");
  assert.deepEqual(settings, { method: "Oman", asr: "standard" });
  // Read from https://www.mara.gov.om/arabic/calendar_page4.asp for 22 June and
  // 22 December 2026. The coordinates are GeoNames', as the city pages use
  // them, not the Ministry's own points: the times have to match all the same.
  const muscat = { lat: 23.5841, lng: 58.4078 };
  const salalah = { lat: 17.0151, lng: 54.0924 };
  const sohar = { lat: 24.3475, lng: 56.7094 };
  const june = new Date(2026, 5, 22);
  const december = new Date(2026, 11, 22);
  const published = [
    { place: muscat, day: june, times: "03:54 05:21 12:14 15:31 19:01 20:24" },
    { place: salalah, day: june, times: "04:30 05:51 12:31 15:55 19:05 20:22" },
    { place: sohar, day: june, times: "03:57 05:26 12:20 15:40 19:09 20:33" },
    { place: muscat, day: december, times: "05:24 06:45 12:10 15:11 17:31 18:46" },
    { place: salalah, day: december, times: "05:31 06:49 12:27 15:37 18:00 19:13" },
    { place: sohar, day: december, times: "05:31 06:53 12:16 15:15 17:35 18:51" },
  ];
  for (const { place, day, times } of published) {
    const actual = dayTimes(place, day, settings);
    // Oman is UTC+4 all year; Etc/GMT-4 is the fixed zone for that.
    const shown = PRAYER_ORDER.map((key) => formatTime(actual[key], "Etc/GMT-4")).join(" ");
    assert.equal(shown, times);
  }
});

test("The Oman method still works away from the Ministry's places", () => {
  // Doha is outside every table, so the times are computed for Doha itself.
  const times = dayTimes({ lat: 25.2854, lng: 51.531 }, DAY, { method: "Oman", asr: "standard" });
  const muscat = dayTimes({ lat: 23.5841, lng: 58.4078 }, DAY, settingsForCountry("OM"));
  const later = (times.dhuhr.getTime() - muscat.dhuhr.getTime()) / 60_000;
  assert.ok(later > 25 && later < 29, `Doha noon is ${later} min after Muscat`);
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
