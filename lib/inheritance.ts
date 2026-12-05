/** Islamic inheritance (fara'id) for the common heirs, in exact fractions.
 *
 * Pure and framework-free, so the rules can be read and tested on their own
 * (tests/inheritance.test.ts). Covers the Quranic shares of 4:11, 4:12 and
 * 4:176, 'awl, radd, the 'Umariyyatan and sisters with daughters. Brothers and
 * sisters are excluded by the grandfather, following the Hanafi position;
 * the other schools let them share with him (muqasama). */

import type { Dict } from "./i18n";

// ------------------------------------------------------------ fractions

export type Frac = { n: number; d: number };
const F = (n: number, d = 1): Frac => simplify({ n, d });
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
function simplify(f: Frac): Frac {
  const g = gcd(Math.abs(f.n), Math.abs(f.d)) || 1;
  return { n: f.n / g, d: f.d / g };
}
const add = (a: Frac, b: Frac) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const mul = (a: Frac, b: Frac) => F(a.n * b.n, a.d * b.d);
export const toNum = (f: Frac) => f.n / f.d;
export const fracLabel = (f: Frac) => (f.n === 0 ? "0" : f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`);

// --------------------------------------------------------------- solver

export type Heirs = {
  husband: boolean;
  wives: number;
  sons: number;
  daughters: number;
  father: boolean;
  mother: boolean;
  grandfather: boolean;
  grandmother: boolean;
  brothers: number;
  sisters: number;
};

export type Share = { label: string; fraction: Frac; perPerson?: Frac; count: number; spouse?: boolean };

/** The dictionary slice the solver writes its labels and notes from. */
export type InheritanceText = Dict["tools"]["inheritance"];
type T = InheritanceText;

export function solve(h: Heirs, t: T): { shares: Share[]; notes: string[] } {
  const notes: string[] = [];
  const shares: Share[] = [];
  const hasChild = h.sons + h.daughters > 0;
  const fatherFigure = h.father || (!h.father && h.grandfather);
  const siblingCount = h.brothers + h.sisters;

  // Siblings are excluded by a son, father, or grandfather.
  const siblingsBlocked = h.sons > 0 || fatherFigure;
  if (siblingsBlocked && siblingCount > 0) {
    notes.push(t.noteBlocked);
  }

  let fixed = F(0);
  const push = (label: string, fraction: Frac, count = 1, spouse = false) => {
    shares.push({
      label,
      fraction,
      count,
      spouse,
      perPerson: count > 1 ? mul(fraction, F(1, count)) : undefined,
    });
    fixed = add(fixed, fraction);
  };

  if (h.husband) push(t.husband, hasChild ? F(1, 4) : F(1, 2), 1, true);
  if (h.wives > 0)
    push(h.wives > 1 ? t.hWives(h.wives) : t.hWife, hasChild ? F(1, 8) : F(1, 4), h.wives, true);
  if (h.mother) {
    // 'Umariyyatan: spouse + father + mother, no children, fewer than two
    // siblings. The mother takes a third of what is left after the spouse,
    // so that the father (a male of her degree) is not given less than her.
    const spouse = shares.filter((s) => s.spouse).reduce((acc, s) => add(acc, s.fraction), F(0));
    const umariyyah = h.father && !hasChild && siblingCount < 2 && spouse.n > 0;
    if (umariyyah) {
      push(t.mother, mul(F(1, 3), add(F(1), F(-spouse.n, spouse.d))));
      notes.push(t.noteUmariyyah);
    } else {
      push(t.mother, hasChild || siblingCount >= 2 ? F(1, 6) : F(1, 3));
    }
  }
  if (h.grandmother && !h.mother) push(t.grandmother, F(1, 6));

  let fatherLabel: string | null = null;
  if (h.father) fatherLabel = t.father;
  else if (h.grandfather) fatherLabel = t.hGrandfather;
  if (fatherLabel && hasChild) push(fatherLabel, F(1, 6));

  // Daughters' fixed shares apply only when there is no son to make them residuaries.
  if (h.sons === 0 && h.daughters > 0) {
    push(
      h.daughters > 1 ? t.hDaughters(h.daughters) : t.hDaughter,
      h.daughters > 1 ? F(2, 3) : F(1, 2),
      h.daughters,
    );
  }

  // Sisters take the daughters' fixed shares when no children, no father figure, no brothers.
  const sistersAsSharers =
    !hasChild && !fatherFigure && h.brothers === 0 && h.sisters > 0;
  if (sistersAsSharers) {
    push(
      h.sisters > 1 ? t.hSisters(h.sisters) : t.hSister,
      h.sisters > 1 ? F(2, 3) : F(1, 2),
      h.sisters,
    );
  }

  let residue = add(F(1), F(-fixed.n, fixed.d));

  if (toNum(residue) > 1e-12) {
    // Residuaries, in order of priority.
    if (h.sons > 0) {
      const units = h.sons * 2 + h.daughters;
      const sonShare = mul(residue, F(2 * h.sons, units));
      shares.push({ label: h.sons > 1 ? t.hSons(h.sons) : t.hSon, fraction: sonShare, count: h.sons, perPerson: h.sons > 1 ? mul(sonShare, F(1, h.sons)) : undefined });
      if (h.daughters > 0) {
        const dShare = mul(residue, F(h.daughters, units));
        shares.push({ label: h.daughters > 1 ? t.hDaughters(h.daughters) : t.hDaughter, fraction: dShare, count: h.daughters, perPerson: h.daughters > 1 ? mul(dShare, F(1, h.daughters)) : undefined });
      }
      notes.push(t.note411);
    } else if (fatherLabel) {
      const existing = shares.find((s) => s.label === fatherLabel);
      if (existing) {
        existing.fraction = add(existing.fraction, residue);
        notes.push(t.noteFatherResidue(fatherLabel));
      } else {
        shares.push({ label: fatherLabel, fraction: residue, count: 1 });
      }
    } else if (!siblingsBlocked && h.brothers > 0) {
      const units = h.brothers * 2 + h.sisters;
      const bShare = mul(residue, F(2 * h.brothers, units));
      shares.push({ label: h.brothers > 1 ? t.hBrothers(h.brothers) : t.hBrother, fraction: bShare, count: h.brothers, perPerson: h.brothers > 1 ? mul(bShare, F(1, h.brothers)) : undefined });
      if (h.sisters > 0) {
        const sShare = mul(residue, F(h.sisters, units));
        shares.push({ label: h.sisters > 1 ? t.hSisters(h.sisters) : t.hSister, fraction: sShare, count: h.sisters, perPerson: h.sisters > 1 ? mul(sShare, F(1, h.sisters)) : undefined });
      }
    } else if (!siblingsBlocked && h.sisters > 0 && h.daughters > 0) {
      // Sisters with daughters are residuaries ('asaba ma'a al-ghayr): the
      // remainder is theirs, not returned to the daughters by radd.
      shares.push({
        label: h.sisters > 1 ? t.hSisters(h.sisters) : t.hSister,
        fraction: residue,
        count: h.sisters,
        perPerson: h.sisters > 1 ? mul(residue, F(1, h.sisters)) : undefined,
      });
      notes.push(t.noteSistersWithDaughters);
    } else {
      distributeRadd(shares, residue, notes, t);
      residue = F(0);
    }
  } else if (toNum(fixed) > 1 + 1e-12) {
    // Awl: shares exceed the estate, so every share is scaled down pro rata.
    for (const s of shares) {
      s.fraction = mul(s.fraction, F(fixed.d, fixed.n));
      if (s.perPerson) s.perPerson = mul(s.fraction, F(1, s.count));
    }
    notes.push(t.noteAwl(fracLabel(fixed)));
  }

  return { shares, notes };
}

function distributeRadd(shares: Share[], residue: Frac, notes: string[], t: T) {
  const sharers = shares.filter((s) => !s.spouse);
  if (sharers.length > 0) {
    const base = sharers.reduce((acc, s) => add(acc, s.fraction), F(0));
    for (const s of sharers) {
      s.fraction = add(s.fraction, mul(residue, mul(s.fraction, F(base.d, base.n))));
      if (s.perPerson) s.perPerson = mul(s.fraction, F(1, s.count));
    }
    notes.push(t.noteRadd);
  } else if (shares.length > 0) {
    const base = shares.reduce((acc, s) => add(acc, s.fraction), F(0));
    for (const s of shares) {
      s.fraction = add(s.fraction, mul(residue, mul(s.fraction, F(base.d, base.n))));
      if (s.perPerson) s.perPerson = mul(s.fraction, F(1, s.count));
    }
    notes.push(t.noteRaddSpouse);
  } else {
    notes.push(t.noteBaytAlMal);
  }
}
