import { nameLocales } from "@/lib/articles";
import { namesPaths, NAMES_REVISION } from "@/lib/names-seo";
import { urlsetXml, xmlResponse } from "@/lib/sitemap";

export const dynamic = "force-static";

/** The Asma ul Husna hub and its 99 names, each name in the locales its
 * article is written in (see `nameLocales`).
 *
 * Its own file because it is its own body of content: a closed, finished set
 * that changes only when the prose is revised, unlike the place pages whose
 * numbers move daily. Search Console reports per sitemap, so keeping the 99
 * separate makes it obvious at a glance whether they are indexed. */
export function GET() {
  return xmlResponse(urlsetXml(namesPaths(nameLocales), NAMES_REVISION));
}
