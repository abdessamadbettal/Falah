import type { Metadata, Viewport } from "next";
import { getDict, locales, type Dict, type Locale } from "./i18n";
import { GITHUB_URL, pageUrl, SITE_URL } from "./site";
import { ABOUT_PATH, TOOL_PATHS, type ToolKey } from "./tools";

export { faqJsonLd, JsonLd } from "./json-ld";
export { ABOUT_PATH, TOOL_CATEGORIES, TOOL_PATHS, type ToolKey } from "./tools";

const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  ar: "ar_MA",
  fr: "fr_FR",
  id: "id_ID",
  es: "es_ES",
};

/** Whether a page belongs in Google's index, and which locales it is
 * genuinely translated into.
 *
 * Every prerendered page is not automatically a page worth indexing. A site
 * that publishes tens of thousands of templated URLs is judged on the whole
 * set, so the long tail that only differs by a name or a number — a city's
 * suburbs, the same verses cut into hizb and mushaf pages, an English hadith
 * under a French menu — stays reachable for readers but is kept out of the
 * index with `noindex, follow`. */
export type IndexOptions = {
  /** false → `noindex, follow`. Links on the page are still followed. */
  index?: boolean;
  /** The hreflang cluster, when the content exists in fewer languages than
   * the interface does. English must be in it: it is the x-default. */
  locales?: readonly Locale[];
  /** The locales this page is published in, when not all of them. The
   * language switcher reads it (`<meta name="falah:locales">`) and sends a
   * reader whose language has no such page to the tool instead of a 404. */
  available?: readonly Locale[];
};

/** Canonical + hreflang + OG metadata for one page in one locale.
 * English (/en) doubles as the x-default. */
export function pageMeta(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  /** Page-specific keywords, replacing the site-wide list for this page.
   * Search engines have long ignored the keywords tag — the terms that
   * actually work are the ones in the title, the H1 and the body copy — so
   * pass real alternative names a reader might type, never a wish list. */
  keywords?: string[],
  opts: IndexOptions = {},
): Metadata {
  const cluster = opts.locales ?? locales;
  const languages = Object.fromEntries(
    cluster.map((l) => [l, pageUrl(l, path)]),
  ) as Record<string, string>;
  languages["x-default"] = pageUrl("en", path);

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    ...(opts.index === false ? { robots: { index: false, follow: true } } : {}),
    ...(opts.available ? { other: { "falah:locales": opts.available.join(",") } } : {}),
    alternates: {
      canonical: pageUrl(locale, path),
      languages,
    },
    openGraph: {
      title,
      description,
      url: pageUrl(locale, path),
      siteName: "Falah.io",
      type: "website",
      locale: OG_LOCALES[locale],
      alternateLocale: cluster.filter((l) => l !== locale).map((l) => OG_LOCALES[l]),
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: "Falah.io — Open-source Islamic Tools" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/og.png`],
    },
  };
}

const KEYWORDS = [
  "Islamic tools",
  "prayer times",
  "qibla",
  "hijri calendar",
  "zakat calculator",
  "quran",
  "open source",
];

/** Site-wide <head> metadata, built per locale by the [locale] layout. */
export function siteMetadata(d: Dict): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.siteTitle, template: d.meta.titleTemplate },
    description: d.meta.siteDescription,
    applicationName: "Falah.io",
    keywords: KEYWORDS,
    robots: { index: true, follow: true },
    appleWebApp: {
      statusBarStyle: "black-translucent",
      title: "Falah.io",
    },
  };
}

export const siteViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};


const APP_BASE = {
  "@type": "WebApplication",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Any (web browser)",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  license: "https://islamiclicense.org/isl-p/1.2/LICENSE.md",
  creator: { "@type": "Organization", name: "Falah.io", url: SITE_URL, sameAs: [GITHUB_URL] },
};

export function toolJsonLd(locale: Locale, path: string, name: string, description: string) {
  const d = getDict(locale);
  const home = pageUrl(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...APP_BASE,
        name,
        description,
        url: pageUrl(locale, path),
        inLanguage: locale,
        isPartOf: { "@type": "WebSite", name: "Falah.io", url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Falah.io", item: home },
          { "@type": "ListItem", position: 2, name: d.common.nav.toolkit, item: `${home}#toolkit` },
          { "@type": "ListItem", position: 3, name, item: pageUrl(locale, path) },
        ],
      },
    ],
  };
}


export function aboutJsonLd(locale: Locale) {
  const d = getDict(locale);
  const home = pageUrl(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        name: d.about.meta.title,
        description: d.about.meta.description,
        url: pageUrl(locale, ABOUT_PATH),
        inLanguage: locale,
        isPartOf: { "@type": "WebSite", name: "Falah.io", url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Falah.io", item: home },
          { "@type": "ListItem", position: 2, name: d.common.nav.about, item: pageUrl(locale, ABOUT_PATH) },
        ],
      },
    ],
  };
}

export function homeJsonLd(locale: Locale) {
  const d = getDict(locale);
  const cards = d.home.toolCards;
  const toolKeys = Object.keys(TOOL_PATHS) as ToolKey[];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Falah.io",
        alternateName: "Falah — Open-source Islamic Tools",
        url: SITE_URL,
        inLanguage: locale,
        description: d.meta.siteDescription,
      },
      {
        ...APP_BASE,
        name: d.meta.siteTitle,
        description: d.meta.siteDescription,
        url: pageUrl(locale),
        inLanguage: locale,
        featureList: Object.values(cards).map((c) => c.name),
      },
      {
        "@type": "ItemList",
        name: d.common.nav.toolkit,
        numberOfItems: toolKeys.length,
        itemListElement: toolKeys.map((key, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: cards[key].name,
          description: cards[key].description,
          url: pageUrl(locale, TOOL_PATHS[key]),
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: d.home.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

