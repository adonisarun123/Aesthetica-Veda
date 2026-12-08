/** Site-wide constants. Facts that change belong in the database, not here. */

/** Proposed canonical origin (PRD section 23). Confirm in Search Console before release. */
export const CANONICAL_ORIGIN = (
  process.env.CANONICAL_ORIGIN ?? "https://aestheticaveda.com"
).replace(/\/$/, "");

export const ORG_NAME = "Aesthetica Veda";
export const ORG_ID = `${CANONICAL_ORIGIN}/#organization`;
export const WEBSITE_ID = `${CANONICAL_ORIGIN}/#website`;
export const CENTRAL_EMAIL = "contact.blr@aestheticaveda.com";

/** Version of the contact-permission text stored with every request. */
export const CONSENT_NOTICE_VERSION = "2026-12-08";
export const CONSENT_TEXT =
  "Please contact me about this request. I understand the clinic will confirm the appointment separately.";

export function abs(path: string) {
  return `${CANONICAL_ORIGIN}${path === "/" ? "/" : path}`;
}

export const HUB_SLUGS = ["skin", "hair", "plastic-surgery", "dental"] as const;
export type HubSlug = (typeof HUB_SLUGS)[number];

export const IST = "Asia/Kolkata";
