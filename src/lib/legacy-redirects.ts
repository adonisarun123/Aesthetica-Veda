/**
 * Redirect register for URLs from the previous site (migration workbook,
 * "Routes" sheet). Applied in src/proxy.ts and mirrored to the `redirects`
 * table by the seed script so the register can be audited.
 *
 * Paths are matched on the raw (still percent-encoded) pathname, because the
 * legacy menu linked to encoded slugs such as /hair-loss%2Fbalding.
 */
export type LegacyRedirect = { source: string; target: string; reason: string };

export const LEGACY_REDIRECTS: LegacyRedirect[] = [
  { source: "/silk-peel-%E2%80%93-diamond-glow", target: "/silk-peel-diamond-glow", reason: "Encoded en dash in legacy slug" },
  { source: "/hair-loss%2Fbalding", target: "/hair-loss", reason: "Encoded slash in legacy slug" },
  { source: "/rhinoplasty%2F-nose-job", target: "/rhinoplasty", reason: "Encoded slash in legacy slug" },
  { source: "/fillings-%2F-restorations", target: "/fillings-and-restorations", reason: "Encoded slash in legacy slug" },
  { source: "/?blogcategory=Acne", target: "/blog?category=acne", reason: "Legacy blog category query" },
  { source: "/?blogcategory=Dental", target: "/blog?category=dental", reason: "Legacy blog category query" },
  { source: "/?blogcategory=Hair", target: "/blog?category=hair", reason: "Legacy blog category query" },
  { source: "/?blogcategory=Skincare", target: "/blog?category=skincare", reason: "Legacy blog category query" },
  { source: "/aboutus", target: "/about", reason: "Legacy about page" },
  { source: "/sitemap.website.xml", target: "/sitemap.xml", reason: "Legacy split sitemap" },
  { source: "/sitemap.ola.xml", target: "/sitemap.xml", reason: "Legacy split sitemap" },
  { source: "/sitemap.blog.xml", target: "/sitemap.xml", reason: "Legacy split sitemap" },
  { source: "/sitemap.ols.xml", target: "/sitemap.xml", reason: "Legacy split sitemap" },
];

const byPath = new Map(LEGACY_REDIRECTS.filter((r) => !r.source.includes("?")).map((r) => [r.source.toLowerCase(), r.target]));
const byCategory = new Map(
  LEGACY_REDIRECTS.filter((r) => r.source.startsWith("/?blogcategory=")).map((r) => [
    r.source.split("=")[1].toLowerCase(),
    r.target,
  ]),
);

/** Returns the redirect target for a raw pathname + search, or null. */
export function legacyTarget(rawPath: string, search: URLSearchParams): string | null {
  const hit = byPath.get(rawPath.toLowerCase());
  if (hit) return hit;
  if (rawPath === "/") {
    const cat = search.get("blogcategory");
    if (cat) return byCategory.get(cat.toLowerCase()) ?? "/blog";
  }
  return null;
}
