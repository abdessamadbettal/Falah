/** Single source of truth for the project's identity. Everything that
 * builds an absolute URL (canonicals, hreflang, sitemap, JSON-LD, OG)
 * reads from here, so forks and preview deploys can rebrand with one
 * env var instead of a find-and-replace. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://falah.io";

/** The canonical absolute URL of a page: "https://falah.io/en/zakat/".
 *
 * trailingSlash is on, so the canonical form carries the slash. Sitemaps,
 * JSON-LD and canonicals all build URLs here — a URL without the slash is a
 * 308 that Google crawls and Search Console reports as a redirect. */
export const pageUrl = (locale: string, path = "") => `${SITE_URL}/${locale}${path}/`;

export const GITHUB_URL = "https://github.com/abdessamadbettal/falah";

/** Google Analytics measurement ID. Set NEXT_PUBLIC_GA_ID to override per
 * deploy, or leave the default. Empty string disables analytics entirely. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
