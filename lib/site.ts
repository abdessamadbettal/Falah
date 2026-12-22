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

/** The curated list of other free Islamic tools and open data, linked from
 * the About page and the footer. An outbound link, not a page of ours: a page
 * mirroring the list would add a thin URL per locale. */
export const AWESOME_LIST_URL = "https://github.com/abdessamadbettal/awesome-islamic-tools";

/** Where donations toward hosting, the domain and time on Falah go, in display order: Ko-fi
 * first because visitors need no account there. Plain links on purpose — the
 * embeddable widgets load third-party scripts, and the site promises none.
 * Keep in step with .github/FUNDING.yml. */
export const DONATE_LINKS = [
  { key: "kofi", label: "Ko-fi", icon: "ph:coffee", url: "https://ko-fi.com/abdessamadbettal" },
  {
    key: "github",
    label: "GitHub Sponsors",
    icon: "ph:github-logo",
    url: "https://github.com/sponsors/abdessamadbettal",
  },
  { key: "paypal", label: "PayPal", icon: "ph:paypal-logo", url: "https://paypal.me/abdessamadbettal" },
] as const;

/** Google Analytics measurement ID. Set NEXT_PUBLIC_GA_ID to override per
 * deploy, or leave the default. Empty string disables analytics entirely. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
