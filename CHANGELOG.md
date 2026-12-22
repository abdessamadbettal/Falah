# Changelog

All notable changes to Falah.io are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed — Islamic accuracy

- **Asr (madhab):** every timetable used the Shafi'i Asr, 45–70 minutes early
  for Hanafi users. Asr is now a setting, Hanafi by default in Pakistan, India,
  Bangladesh, Afghanistan and Central Asia
- **Calculation methods:** added Morocco (Habous, Fajr 19°/Isha 17°) and
  Tehran; Indonesia now defaults to the Kemenag 20°/18° angles, the UK to the
  Moonsighting Committee, and Egypt's authority covers Sudan, Libya, Syria,
  Lebanon and Iraq
- **Inheritance:** the 'Umariyyatan (spouse + father + mother) now give the
  mother a third of the remainder, and full sisters inherit the remainder
  alongside daughters ('asaba ma'a al-ghayr) instead of it returning by radd
- **White Days:** 13 Dhu al-Hijjah, a day of Tashriq on which fasting is
  forbidden, is no longer marked or exported as a recommended fast
- **Ayah Finder:** typed Arabic now meets the Uthmani spelling: dagger alef
  (العالمين), rasm forms (الصلاة, إبراهيم, الليل), hamza on any seat (آمنوا,
  يسألونك) and the joined call (يا أيها). Searching a verse as typed matches
  every word in 96% of ayahs, up from 35%
- **Hadith search:** "انما الاعمال" now finds "إِنَّمَا الأَعْمَالُ"; hamza on
  alef, ة and ى are folded on both sides of the comparison

### Changed

- License: from MIT to the Islamic Software License - Permissive (ISL-P) 1.2.
  The MIT notice for earlier work is kept in `LICENSES/MIT.txt`
- Build: pages that were only noindex copies are no longer generated. Place
  pages are built only where indexed, and hadith chapters only in English and
  Arabic, the languages of the text. Links and the language switcher fall
  back to a page that exists. 49,487 → 8,165 pages, 4.6 GB → 2.8 GB of
  output, local build ~5 min → under 1 min. CI caches the datasets and
  `.next/cache`, and Vercel skips builds for docs/test-only commits.
- Search: only pages with real search demand are offered for indexing — place
  pages in countries with a Muslim majority or community and in the languages
  spoken there, name pages where an article exists, no hadith pagination.
  Sitemaps went from ~13,250 to ~3,550 URLs. See `lib/place-index.ts`
- Each visitor now downloads only their own language: initial JavaScript per
  page fell from ~354 KB to ~234 KB gzipped
- Every animation honours the OS "reduce motion" setting
- "/" and legacy URLs redirect on the server (`vercel.json`); `/llms.txt` is
  generated from the tool registry
- Keyword-first home page titles in every language

### Removed

- The offline service worker and install prompt (Serwist). `public/sw.js` now
  unregisters any worker a returning visitor still has

### Added

- Tests (`npm test`) for fara'id, prayer-time defaults and Hijri rules, run in CI

- Arabic (RTL) localization with English served unprefixed at the site root
- 20 client-side tools: prayer times, Hijri calendar, Ramadan countdown, date
  converter, digital tasbeeh, Qibla finder, mosque finder, Quran explorer,
  tafseer, ayah finder, hadith collections, 99 Names, Hisnul Muslim, Quran
  reading planner (khatam), Umrah simulator, Zakat calculator, inheritance
  calculator, Hijri age, Quran card maker, and date stamp
- Hadith collections: 36,000+ hadiths across the six canonical books, the
  Muwatta and three Forty Hadith collections, prerendered as ~1,070 pages per
  locale — a page per kitab (split into parts past 50 hadiths) and a page per
  hadith for the Forty Hadith collections, with authentication grades,
  `Book`/`Chapter`/`Quotation` structured data, and a client-side search
  across every collection and book title
- Prayer times for every country and 7,654 cities, prerendered as 23,694 pages
  across the three locales — a country hub comparing its largest cities and a
  page per city with today's five prayers, a live countdown, the month's
  timetable, coordinates, timezone, qibla bearing and distance to Makkah,
  `City`/`Country`/`BreadcrumbList` structured data, and their own sitemaps.
  Places come from GeoNames; Arabic and French city names are committed as
  `lib/city-names.json`
- Reusable form primitives (`Button`, `Input`, `Select`, `Checkbox`, `Field`)
- Skip-to-content link and installable PWA icons
- CI workflow (lint, typecheck, build) and contributor documentation
