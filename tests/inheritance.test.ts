/** Fara'id cases with known answers from the classical texts. Run with
 * `npm test`. Each case lists the share every heir must receive. */

import assert from "node:assert/strict";
import { test } from "node:test";
import { inheritance as en } from "../locales/en/tools/inheritance.ts";
import { fracLabel, type Heirs, solve } from "../lib/inheritance.ts";

const NONE: Heirs = {
  husband: false,
  wives: 0,
  sons: 0,
  daughters: 0,
  father: false,
  mother: false,
  grandfather: false,
  grandmother: false,
  brothers: 0,
  sisters: 0,
};

/** label → fraction, e.g. { Husband: "1/2", Mother: "1/6" }. */
function shares(heirs: Partial<Heirs>): Record<string, string> {
  const { shares } = solve({ ...NONE, ...heirs }, en);
  return Object.fromEntries(shares.map((s) => [s.label, fracLabel(s.fraction)]));
}

test("husband and son: 1/4 and the rest (4:12, 4:11)", () => {
  assert.deepEqual(shares({ husband: true, sons: 1 }), { [en.husband]: "1/4", [en.hSon]: "3/4" });
});

test("son and daughter: the son takes twice the daughter (4:11)", () => {
  assert.deepEqual(shares({ sons: 1, daughters: 1 }), { [en.hSon]: "2/3", [en.hDaughter]: "1/3" });
});

test("'Umariyyah with a husband: mother takes 1/3 of the remainder, not of the estate", () => {
  assert.deepEqual(shares({ husband: true, father: true, mother: true }), {
    [en.husband]: "1/2",
    [en.mother]: "1/6",
    [en.father]: "1/3",
  });
});

test("'Umariyyah with a wife: 1/4, 1/4, 1/2", () => {
  assert.deepEqual(shares({ wives: 1, father: true, mother: true }), {
    [en.hWife]: "1/4",
    [en.mother]: "1/4",
    [en.father]: "1/2",
  });
});

test("no spouse: mother 1/3, father the rest", () => {
  assert.deepEqual(shares({ father: true, mother: true }), { [en.mother]: "1/3", [en.father]: "2/3" });
});

test("daughter and full sister: the sister takes the remainder ('asaba ma'a al-ghayr)", () => {
  assert.deepEqual(shares({ daughters: 1, sisters: 1 }), {
    [en.hDaughter]: "1/2",
    [en.hSister]: "1/2",
  });
});

test("father with a daughter: 1/6 plus the remainder", () => {
  assert.deepEqual(shares({ father: true, daughters: 1 }), {
    [en.father]: "1/2",
    [en.hDaughter]: "1/2",
  });
});

test("'awl: husband, two full sisters and mother — 6 becomes 8", () => {
  assert.deepEqual(shares({ husband: true, sisters: 2, mother: true }), {
    [en.husband]: "3/8",
    [en.mother]: "1/8",
    [en.hSisters(2)]: "1/2",
  });
});

test("radd: a lone daughter receives the whole estate", () => {
  assert.deepEqual(shares({ daughters: 1 }), { [en.hDaughter]: "1" });
});

test("a son excludes brothers and sisters", () => {
  assert.deepEqual(shares({ sons: 1, brothers: 2, sisters: 1 }), { [en.hSon]: "1" });
});
