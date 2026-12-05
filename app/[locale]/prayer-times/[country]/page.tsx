import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Faq } from "@/components/faq";
import { CityIndex, PlaceCrumbs } from "@/components/prayer-browse";
import { CountryToday } from "@/components/prayer-country";
import { ToolShell } from "@/components/ui";
import { getDict, type Locale } from "@/lib/i18n";
import { placeLocales } from "@/lib/place-index";
import { cityName, countryName, places } from "@/lib/places";
import { countryRows } from "@/lib/prayer-board";
import { settingsForCountry } from "@/lib/prayer-calc";
import {
  countryDescription,
  countryJsonLd,
  countryTitle,
  placeIndex,
} from "@/lib/prayer-places";
import { countryPath } from "@/lib/prayer-paths";
import { JsonLd, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ locale: Locale; country: string }> };

/** How many cities the comparison table shows before the full index takes
 * over. Twelve rows is the most a phone can scroll without the table becoming
 * the page; everything else is one tap away in the index below it. */
const COMPARE = 12;

/** Only indexed countries, each in its search languages (lib/place-index.ts). */
export async function generateStaticParams() {
  const all = await places();
  return all.countries
    .filter((c) => all.indexedCountries.has(c.code))
    .flatMap((c) => placeLocales(c.code).map((locale) => ({ locale, country: c.slug })));
}

async function resolve(slug: string) {
  const all = await places();
  const country = all.countryBySlug.get(slug);
  if (!country) return null;
  const cities = all.citiesByCountry.get(country.code) ?? [];
  return {
    country,
    /** Largest first; the comparison table reads today's times for these. */
    cities,
    /** The ones with a page of their own, for the index and the links. */
    published: cities.filter((c) => all.indexed.has(c.id)),
    settings: settingsForCountry(country.code),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, country: slug } = await params;
  const found = await resolve(slug);
  if (!found) return {};
  return pageMeta(
    locale,
    countryPath(found.country.slug),
    countryTitle(locale, found.country),
    countryDescription(locale, found.country, found.published),
    undefined,
    placeIndex(found.country.code),
  );
}

export default async function Page({ params }: Props) {
  const { locale, country: slug } = await params;
  const found = await resolve(slug);
  if (!found) notFound();
  const { country, cities, published, settings } = found;

  const d = getDict(locale);
  const p = d.prayerPlaces;
  const name = countryName(locale, country.code);
  const path = countryPath(country.slug);
  const title = countryTitle(locale, country);
  const description = countryDescription(locale, country, published);
  const hasPage = new Set(published.map((c) => c.id));

  const compared = cities.slice(0, COMPARE).map((city) => ({
    slug: city.slug,
    linked: hasPage.has(city.id),
    name: cityName(locale, city),
    lat: city.lat,
    lng: city.lng,
    tz: city.tz,
  }));

  const faq = p.countryFaq(
    name,
    d.tools.prayer.methods[settings.method],
    published.length,
    published[0] ? cityName(locale, published[0]) : name,
  );

  return (
    <ToolShell
      icon="ph:mosque"
      title={p.countryH1(name)}
      side={d.tools.prayer.side}
      intro={p.countryIntro(name, published.length)}
      wide
      above={<PlaceCrumbs locale={locale} trail={[{ name }]} />}
    >
      <JsonLd
        data={countryJsonLd({ locale, country, cities: published, path, title, description, faq })}
      />

      {/* Rendered from the build day so the table is in the HTML a crawler
          reads; the component recomputes it for the reader's today on mount. */}
      <CountryToday
        countrySlug={country.slug}
        countryName={name}
        cities={compared}
        settings={settings}
        initial={countryRows(compared, settings)}
      />

      <CityIndex locale={locale} country={country} cities={published} />

      <Faq eyebrow={p.faqEyebrow} heading={p.faqH2(name)} items={faq} />
    </ToolShell>
  );
}
