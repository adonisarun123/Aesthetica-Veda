import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Indexable only after cutover (SITE_INDEXABLE=true on production). Until then,
  // and on every preview, the new site stays out of search to protect the live one.
  const production = process.env.SITE_INDEXABLE === "true" && process.env.VERCEL_ENV !== "preview";
  return {
    rules: production
      ? [{ userAgent: "*", allow: "/", disallow: ["/staff", "/api/", "/search", "/m/"] }]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: abs("/sitemap.xml"),
  };
}
