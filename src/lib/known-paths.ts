import { BRANCHES } from "../../content/branches";
import { HUBS, TREATMENTS } from "../../content/catalogue";
import { TEAM } from "../../content/team";

/*
 * With Cache Components, a page that calls notFound() after streaming starts
 * answers 200 (with noindex). The proxy uses these code-managed lists to send a
 * real 404 for unknown slugs instead (PRD section 27: removed URLs must 404 or
 * redirect). Keep in step with the seed files; the seed is the source of both.
 */
const ROOT_ROUTES = [
  "about", "blog", "careers", "clinics", "contact-us", "editorial-policy", "our-team",
  "patient-resources", "privacy-policy", "thank-you", "search", "shop", "staff", "terms-and-conditions", "f", "m", "api",
];

export const KNOWN_ROOT = new Set([...ROOT_ROUTES, ...HUBS.map((h) => h.slug), ...TREATMENTS.map((t) => t.slug)]);
export const KNOWN_CLINICS = new Set(BRANCHES.filter((b) => b.status === "published").map((b) => b.slug));
export const KNOWN_TEAM = new Set(TEAM.filter((t) => t.status === "published" && t.slug).map((t) => t.slug!));

/** True when the path is certainly not a page on this site. */
export function isUnknownPath(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return false;
  if (parts.length === 1) return !KNOWN_ROOT.has(parts[0]) && !parts[0].includes(".");
  if (parts.length === 2 && parts[0] === "clinics") return !KNOWN_CLINICS.has(parts[1]);
  if (parts.length === 2 && parts[0] === "our-team") return !KNOWN_TEAM.has(parts[1]);
  return false;
}
