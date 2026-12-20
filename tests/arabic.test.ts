/** Search folding: typed Arabic has to meet the Uthmani text and the hadith
 * text however each spells a word. Every ayah word below is copied from the
 * Tanzil Uthmani edition the search index is built from, at the verse noted. */

import assert from "node:assert/strict";
import { test } from "node:test";
import { foldArabic, quranSearchKey, quranWordForms } from "../lib/arabic.ts";

/** Does the typed word meet the Uthmani word? */
const meets = (typed: string, uthmani: string) => quranWordForms(uthmani).includes(quranSearchKey(typed));

test("foldArabic folds hamza seats, ta marbuta and alef maqsura on both sides", () => {
  // Sahih al-Bukhari 1
  assert.equal(foldArabic("إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ"), foldArabic("انما الاعمال بالنيات"));
  assert.equal(foldArabic("الصَّلَاةُ"), foldArabic("الصلاه"));
  assert.equal(foldArabic("عَلَى"), foldArabic("علي"));
});

test("a dagger alef may be typed or left out", () => {
  assert.ok(meets("العالمين", "ٱلْعَٰلَمِينَ")); // 1:2
  assert.ok(meets("الرحمن", "ٱلرَّحْمَٰنِ")); // 1:3
  assert.ok(meets("هذا", "هَٰذَا")); // 2:25
  assert.ok(meets("السماوات", "ٱلسَّمَٰوَٰتِ")); // 2:33
  assert.ok(meets("وتعالى", "وَتَعَٰلَىٰ")); // 17:43
});

test("rasm spellings meet their typed forms", () => {
  assert.ok(meets("الصلاة", "ٱلصَّلَوٰةَ")); // 2:3
  assert.ok(meets("التوراة", "ٱلتَّوْرَىٰةَ")); // 3:3
  assert.ok(meets("إبراهيم", "إِبْرَٰهِۦمَ")); // 2:124
  assert.ok(meets("الليل", "ٱلَّيْلِ")); // 2:164
  assert.ok(meets("واللاتي", "وَٱلَّٰتِى")); // 4:15
  assert.ok(meets("أولو", "أُو۟لُوا۟")); // 3:7
});

test("hamza is matched whatever seat it is typed on", () => {
  assert.ok(meets("آمنوا", "ءَامَنُوا۟")); // 2:9
  assert.ok(meets("وبالآخرة", "وَبِٱلْءَاخِرَةِ")); // 2:4
  assert.ok(meets("القرآن", "ٱلْقُرْءَانُ")); // 2:185
  assert.ok(meets("يسألونك", "يَسْـَٔلُونَكَ")); // 2:189
  assert.ok(meets("بآياتنا", "بِـَٔايَٰتِنَآ")); // 2:39
  assert.ok(meets("أرأيتم", "أَرَءَيْتُمْ")); // 6:46
  assert.ok(meets("أأنتم", "ءَأَنتُمْ")); // 2:140
});

test("a call joined to its word in the rasm can be typed as two words", () => {
  assert.ok(quranWordForms("يَٰٓأَيُّهَا").includes(quranSearchKey("يا أيها"))); // 2:21
  assert.ok(quranWordForms("وَيَٰقَوْمِ").includes(quranSearchKey("ويا قوم"))); // 11:29
  assert.ok(quranWordForms("هَٰٓأَنتُمْ").includes(quranSearchKey("ها أنتم"))); // 3:66
  assert.ok(quranWordForms("يَٰٓأَيُّهَا").includes(quranSearchKey("أيها")));
});

test("words typed the way they are written keep a single form", () => {
  assert.deepEqual(quranWordForms("ٱللَّهِ"), ["الله"]);
  assert.deepEqual(quranWordForms("رَبِّ"), ["رب"]);
});
