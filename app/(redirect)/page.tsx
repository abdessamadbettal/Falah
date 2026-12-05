import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

/** Fallback only. On Vercel, "/" never reaches this page: vercel.json
 * redirects it on the server (saved `locale` cookie, then Accept-Language,
 * then English). This keeps `next dev` and other static hosts working. */
const DETECT = `(function(){try{var m=document.cookie.match(/(?:^|; )locale=(\\w+)/),l=m?m[1]:(navigator.language||"").slice(0,2);location.replace(/^(ar|fr|id|es)$/.test(l)?"/"+l+"/":"/en/")}catch(e){location.replace("/en/")}})();`;

// The bare "/" is where people paste "falah.io", so it needs full social
// cards even though it only redirects. English is the crawler default.
const d = getDict("en");
const OG_IMAGE = `${SITE_URL}/og.png`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: d.meta.siteTitle,
  description: d.meta.siteDescription,
  robots: { index: false, follow: true },
  alternates: { canonical: `${SITE_URL}/en/` },
  openGraph: {
    title: d.meta.siteTitle,
    description: d.meta.siteDescription,
    url: `${SITE_URL}/en/`,
    siteName: "Falah.io",
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_MA", "fr_FR", "id_ID", "es_ES"],
    images: [
      { url: OG_IMAGE, width: 1200, height: 630, alt: "Falah.io — Open-source Islamic Tools" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: d.meta.siteTitle,
    description: d.meta.siteDescription,
    images: [OG_IMAGE],
  },
};

/** The bare root: every locale lives under its prefix, so "/" only picks
 * a language. English is the crawler/no-JS default. */
export default function RootRedirect() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DETECT }} />
      <meta httpEquiv="refresh" content="0;url=/en/" />
      <noscript>
        <p>
          Falah.io — <Link href="/en/">English</Link> ·{" "}
          <Link href="/ar/" lang="ar">العربية</Link> ·{" "}
          <Link href="/fr/" lang="fr">Français</Link> ·{" "}
          <Link href="/id/" lang="id">Bahasa Indonesia</Link> ·{" "}
          <Link href="/es/" lang="es">Español</Link>
        </p>
      </noscript>
    </>
  );
}
