import type { NextConfig } from "next";

/** A fully static site: every page is prerendered HTML, served from the CDN.
 * trailingSlash is on, so every canonical URL ends in "/" — keep links,
 * sitemaps and structured data in that form (see `abs` in lib/seo.tsx). */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
