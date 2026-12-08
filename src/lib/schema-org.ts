import type { Article, BranchWithHours, Hub, Professional, Treatment } from "./data";
import { CANONICAL_ORIGIN, ORG_ID, ORG_NAME, WEBSITE_ID, abs } from "./site";
import { isoDate } from "./format";

/*
 * JSON-LD builders (PRD section 18). Only verified facts become structured
 * data: unverified addresses, phones and hours are left out rather than
 * guessed. Held records never reach these functions.
 */

type Node = Record<string, unknown>;

export function graph(...nodes: (Node | null | undefined)[]) {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

export function organization(branches: BranchWithHours[]): Node {
  return {
    "@type": "MedicalOrganization",
    "@id": ORG_ID,
    name: ORG_NAME,
    url: abs("/"),
    logo: abs("/brand/logo.png"),
    medicalSpecialty: ["Dermatology", "Dentistry", "PlasticSurgery"],
    subOrganization: branches.map((b) => ({ "@id": clinicId(b.slug) })),
  };
}

export function website(): Node {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: abs("/"),
    name: ORG_NAME,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
  };
}

export const clinicId = (slug: string) => `${CANONICAL_ORIGIN}/clinics/${slug}#clinic`;
export const personId = (slug: string) => `${CANONICAL_ORIGIN}/our-team/${slug}#person`;

export function clinic(b: BranchWithHours): Node {
  const node: Node = {
    "@type": "MedicalClinic",
    "@id": clinicId(b.slug),
    name: b.name,
    url: abs(`/clinics/${b.slug}`),
    parentOrganization: { "@id": ORG_ID },
    isAcceptingNewPatients: true,
  };
  if (b.addressVerified) {
    node.address = {
      "@type": "PostalAddress",
      streetAddress: [b.floor, b.streetAddress].filter(Boolean).join(", "),
      addressLocality: b.city,
      addressRegion: b.region,
      postalCode: b.postalCode,
      addressCountry: b.country,
    };
    if (b.mapUrl) node.hasMap = b.mapUrl;
  }
  if (b.phone && b.phoneVerified) node.telephone = b.phone;
  if (b.hoursVerified && b.hours.length) {
    node.openingHoursSpecification = b.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][h.day]}`,
      opens: h.opens.slice(0, 5),
      closes: h.closes.slice(0, 5),
    }));
  }
  return node;
}

export function person(p: Professional): Node {
  const node: Node = {
    "@type": p.isPhysician ? ["Person", "Physician"] : "Person",
    "@id": personId(p.slug!),
    name: p.name,
    url: abs(`/our-team/${p.slug}`),
    worksFor: { "@id": ORG_ID },
  };
  if (p.jobTitle ?? p.role) node.jobTitle = p.jobTitle ?? p.role;
  if (p.portrait) node.image = abs(p.portrait.src);
  return node;
}

export function breadcrumbs(items: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function webPage(opts: {
  path: string;
  name: string;
  description?: string | null;
  type?: string;
  about?: Node;
  reviewedBy?: Professional | null;
  lastReviewed?: string | null;
  modified?: Date | null;
}): Node {
  const node: Node = {
    "@type": opts.type ?? "WebPage",
    "@id": `${abs(opts.path)}#webpage`,
    url: abs(opts.path),
    name: opts.name,
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en-IN",
  };
  if (opts.description) node.description = opts.description;
  if (opts.about) node.about = opts.about;
  if (opts.reviewedBy?.slug) node.reviewedBy = { "@id": personId(opts.reviewedBy.slug) };
  if (opts.lastReviewed) node.lastReviewed = opts.lastReviewed;
  if (opts.modified) node.dateModified = isoDate(opts.modified);
  return node;
}

export function treatmentPage(t: Treatment, hub: Hub, reviewer: Professional | null): Node {
  return webPage({
    path: `/${t.slug}`,
    name: t.name,
    description: t.seoDescription,
    type: "MedicalWebPage",
    about: { "@type": t.schemaType, name: t.name.replace(/\s*\(.*\)$/, "") },
    // Clinical review fields appear only once a named reviewer has signed off.
    reviewedBy: t.lastReviewed ? reviewer : null,
    lastReviewed: t.lastReviewed,
    modified: t.updatedAt,
  });
}

export function hubPage(h: Hub): Node {
  const node = webPage({ path: `/${h.slug}`, name: h.name, description: h.intro, type: "MedicalWebPage" });
  if (h.schemaSpecialty) node.specialty = `https://schema.org/${h.schemaSpecialty}`;
  return node;
}

export function profilePage(p: Professional): Node {
  return {
    ...webPage({ path: `/our-team/${p.slug}`, name: p.name, type: "ProfilePage" }),
    mainEntity: { "@id": personId(p.slug!) },
  };
}

export function article(a: Article, author: Professional | null): Node {
  const node: Node = {
    "@type": "Article",
    "@id": `${abs(`/f/${a.slug}`)}#article`,
    headline: a.title,
    url: abs(`/f/${a.slug}`),
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
    datePublished: isoDate(a.publishedAt),
    dateModified: isoDate(a.modifiedAt ?? a.publishedAt),
  };
  if (author?.slug) node.author = { "@id": personId(author.slug) };
  else node.author = { "@id": ORG_ID };
  return node;
}
