/** Hijri calendar rules. */

import assert from "node:assert/strict";
import { test } from "node:test";
import { hijriFromGregorian, hijriToGregorian, isWhiteDay, utcNoon } from "../lib/hijri.ts";

test("White Days are the 13th–15th, but never 13 Dhu al-Hijjah (a day of Tashriq)", () => {
  assert.equal(isWhiteDay(9, 13), true);
  assert.equal(isWhiteDay(9, 16), false);
  assert.equal(isWhiteDay(12, 13), false);
  assert.equal(isWhiteDay(12, 14), true);
});

test("Umm al-Qura round-trips: 1 Ramadan 1447 is 18 February 2026", () => {
  const start = hijriToGregorian({ year: 1447, month: 9, day: 1 });
  assert.equal(start?.toISOString().slice(0, 10), "2026-02-18");
  assert.deepEqual(hijriFromGregorian(utcNoon(2026, 1, 18)), { year: 1447, month: 9, day: 1 });
});

test("day 30 of a 29-day month does not exist", () => {
  const lengths = Array.from({ length: 12 }, (_, i) =>
    hijriToGregorian({ year: 1447, month: i + 1, day: 30 }) ? 30 : 29,
  );
  assert.ok(lengths.includes(29) && lengths.includes(30));
});

test("invalid or extreme Hijri years return null instead of throwing RangeError", () => {
  assert.equal(hijriToGregorian({ year: Number.NaN, month: 9, day: 1 }), null);
  assert.equal(hijriToGregorian({ year: 1_000_000, month: 9, day: 1 }), null);
  assert.equal(hijriToGregorian({ year: 0, month: 1, day: 1 }), null);
});
