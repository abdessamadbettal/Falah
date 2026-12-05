import { places } from "@/lib/places";
import { cityPaths } from "@/lib/prayer-places";
import { PLACES_REVISION } from "@/lib/prayer-paths";
import { urlsetXml, xmlResponse } from "@/lib/sitemap";

export const dynamic = "force-static";

/** The indexed cities only, each in the languages its people search in —
 * ~900 of the ~7,700 places, ~1,100 URLs. The rest render with `noindex` and
 * stay out of here; lib/place-index.ts holds the policy. */
export async function GET() {
  return xmlResponse(urlsetXml(cityPaths(await places()), PLACES_REVISION));
}
