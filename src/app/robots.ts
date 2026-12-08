import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Only the production deployment is indexable; previews stay out of search.
  const production = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;
  return {
    rules: production
      ? [{ userAgent: "*", allow: "/", disallow: ["/staff", "/api/", "/search", "/m/"] }]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: abs("/sitemap.xml"),
  };
}
