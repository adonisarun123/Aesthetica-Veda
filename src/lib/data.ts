import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { db, schema } from "@/db";

const {
  hubs,
  treatments,
  branches,
  branchHours,
  branchExceptions,
  professionals,
  professionalBranches,
  offerings,
  articles,
  pages,
  products,
} = schema;

/*
 * Public reads. Every function is cached and tagged so a publish action can
 * refresh exactly the affected routes (PRD section 19). Only published rows
 * ever leave these functions.
 */

export type Hub = typeof hubs.$inferSelect;
export type Treatment = typeof treatments.$inferSelect;
export type Branch = typeof branches.$inferSelect;
export type Hours = typeof branchHours.$inferSelect;
export type Professional = typeof professionals.$inferSelect;
export type Article = typeof articles.$inferSelect;

export async function getHubs() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  return db.select().from(hubs).orderBy(asc(hubs.sortOrder));
}

export async function getTreatmentsIndex() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  return db
    .select({
      id: treatments.id,
      slug: treatments.slug,
      name: treatments.name,
      summary: treatments.summary,
      hubId: treatments.hubId,
      synonyms: treatments.synonyms,
      featured: treatments.featured,
      legacyName: treatments.legacyName,
    })
    .from(treatments)
    .where(eq(treatments.status, "published"))
    .orderBy(asc(treatments.sortOrder));
}

export async function getNavigation() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  const [hubRows, rows] = await Promise.all([getHubs(), getTreatmentsIndex()]);
  return hubRows.map((h) => ({
    slug: h.slug,
    name: h.name,
    treatments: rows.filter((t) => t.hubId === h.id).map((t) => ({ slug: t.slug, name: t.name })),
  }));
}

export async function getHub(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  const [hub] = await db.select().from(hubs).where(eq(hubs.slug, slug));
  if (!hub) return null;
  const items = await db
    .select()
    .from(treatments)
    .where(and(eq(treatments.hubId, hub.id), eq(treatments.status, "published")))
    .orderBy(asc(treatments.sortOrder));
  return { hub, treatments: items };
}

export async function getTreatment(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue", `treatment:${slug}`);
  const [row] = await db
    .select({ t: treatments, hub: hubs })
    .from(treatments)
    .innerJoin(hubs, eq(hubs.id, treatments.hubId))
    .where(and(eq(treatments.slug, slug), eq(treatments.status, "published")));
  if (!row) return null;

  const reviewer = row.t.reviewerId
    ? (
        await db
          .select()
          .from(professionals)
          .where(and(eq(professionals.id, row.t.reviewerId), eq(professionals.status, "published")))
      )[0] ?? null
    : null;

  // Only live, confirmed offerings (PRD section 11 "Find care").
  const today = new Date().toISOString().slice(0, 10);
  const live = await db
    .select({ o: offerings, branch: branches, pro: professionals })
    .from(offerings)
    .innerJoin(branches, eq(branches.id, offerings.branchId))
    .leftJoin(professionals, eq(professionals.id, offerings.professionalId))
    .where(
      and(
        eq(offerings.treatmentId, row.t.id),
        eq(offerings.status, "published"),
        eq(branches.status, "published"),
      ),
    );
  const offeringsLive = live.filter(
    (r) =>
      (!r.o.validFrom || r.o.validFrom <= today) &&
      (!r.o.validTo || r.o.validTo >= today) &&
      (!r.pro || r.pro.status === "published"),
  );

  const related = await db
    .select({ slug: treatments.slug, name: treatments.name })
    .from(treatments)
    .where(and(eq(treatments.hubId, row.hub.id), eq(treatments.status, "published")))
    .orderBy(asc(treatments.sortOrder));

  return {
    treatment: row.t,
    hub: row.hub,
    reviewer,
    offerings: offeringsLive,
    related: related.filter((r) => r.slug !== slug),
  };
}

export async function getPublishedTreatmentSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue");
  const rows = await db
    .select({ slug: treatments.slug })
    .from(treatments)
    .where(eq(treatments.status, "published"));
  return rows.map((r) => r.slug);
}

/* ------------------------------------------------------------------ */

export async function getBranches() {
  "use cache";
  cacheLife("hours");
  cacheTag("branches");
  const rows = await db
    .select()
    .from(branches)
    .where(eq(branches.status, "published"))
    .orderBy(asc(branches.sortOrder));
  const ids = rows.map((r) => r.id);
  const hours = ids.length
    ? await db
        .select()
        .from(branchHours)
        .where(inArray(branchHours.branchId, ids))
        .orderBy(asc(branchHours.day), asc(branchHours.opens))
    : [];
  return rows.map((b) => ({ ...b, hours: hours.filter((h) => h.branchId === b.id) }));
}

export type BranchWithHours = Awaited<ReturnType<typeof getBranches>>[number];

export async function getBranch(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("branches", `branch:${slug}`);
  const all = await getBranches();
  const branch = all.find((b) => b.slug === slug);
  if (!branch) return null;
  const today = new Date().toISOString().slice(0, 10);
  const exceptions = await db
    .select()
    .from(branchExceptions)
    .where(eq(branchExceptions.branchId, branch.id))
    .orderBy(asc(branchExceptions.onDate));
  const team = await db
    .select({ pro: professionals, link: professionalBranches })
    .from(professionalBranches)
    .innerJoin(professionals, eq(professionals.id, professionalBranches.professionalId))
    .where(
      and(
        eq(professionalBranches.branchId, branch.id),
        eq(professionalBranches.status, "published"),
        eq(professionals.status, "published"),
      ),
    )
    .orderBy(asc(professionals.sortOrder));
  const services = await db
    .select({ slug: treatments.slug, name: treatments.name, visitType: offerings.visitType })
    .from(offerings)
    .innerJoin(treatments, eq(treatments.id, offerings.treatmentId))
    .where(
      and(
        eq(offerings.branchId, branch.id),
        eq(offerings.status, "published"),
        eq(treatments.status, "published"),
      ),
    );
  return {
    branch,
    exceptions: exceptions.filter((e) => e.onDate >= today),
    team,
    services,
  };
}

/* ------------------------------------------------------------------ */

export async function getProfessionals() {
  "use cache";
  cacheLife("hours");
  cacheTag("team");
  const rows = await db
    .select()
    .from(professionals)
    .where(and(eq(professionals.status, "published"), isNotNull(professionals.slug)))
    .orderBy(asc(professionals.sortOrder));
  const links = await db
    .select({ professionalId: professionalBranches.professionalId, branchSlug: branches.slug, branchName: branches.shortName })
    .from(professionalBranches)
    .innerJoin(branches, eq(branches.id, professionalBranches.branchId))
    .where(and(eq(professionalBranches.status, "published"), eq(branches.status, "published")));
  return rows.map((p) => ({
    ...p,
    branches: links.filter((l) => l.professionalId === p.id).map((l) => ({ slug: l.branchSlug, name: l.branchName })),
  }));
}

export type ProfessionalWithBranches = Awaited<ReturnType<typeof getProfessionals>>[number];

export async function getProfessional(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("team", `pro:${slug}`);
  const all = await getProfessionals();
  const pro = all.find((p) => p.slug === slug);
  if (!pro) return null;
  const reviewed = await db
    .select({ slug: treatments.slug, name: treatments.name })
    .from(treatments)
    .where(and(eq(treatments.reviewerId, pro.id), eq(treatments.status, "published")));
  const offered = await db
    .selectDistinct({ slug: treatments.slug, name: treatments.name })
    .from(offerings)
    .innerJoin(treatments, eq(treatments.id, offerings.treatmentId))
    .where(
      and(
        eq(offerings.professionalId, pro.id),
        eq(offerings.status, "published"),
        eq(treatments.status, "published"),
      ),
    );
  const written = await db
    .select({ slug: articles.slug, title: articles.title })
    .from(articles)
    .where(and(eq(articles.authorId, pro.id), eq(articles.status, "published")));
  return { pro, reviewed, offered, written };
}

/* ------------------------------------------------------------------ */

export const ARTICLE_CATEGORIES = ["acne", "dental", "hair", "skincare"] as const;

export async function getArticles() {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return db
    .select({
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      category: articles.category,
      publishedAt: articles.publishedAt,
      heroImage: articles.heroImage,
    })
    .from(articles)
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishedAt));
}

export async function getArticle(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("articles", `article:${slug}`);
  const [row] = await db
    .select()
    .from(articles)
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")));
  if (!row) return null;
  const ids = [row.authorId, row.reviewerId].filter(Boolean) as string[];
  const people = ids.length
    ? await db
        .select()
        .from(professionals)
        .where(and(inArray(professionals.id, ids), eq(professionals.status, "published")))
    : [];
  return {
    article: row,
    author: people.find((p) => p.id === row.authorId) ?? null,
    reviewer: people.find((p) => p.id === row.reviewerId) ?? null,
  };
}

/* ------------------------------------------------------------------ */

export async function getPage(path: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("pages", `page:${path}`);
  const [row] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.path, path), eq(pages.status, "published")));
  return row ?? null;
}

export async function getProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return db.select().from(products).where(eq(products.status, "published")).orderBy(asc(products.name));
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const [row] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, "published")));
  return row ?? null;
}

/** Controlled choices for the request form (GET /api/options and server render). */
export async function getRequestOptions() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalogue", "branches", "team");
  const [branchRows, treatmentRows, pros, hubRows] = await Promise.all([
    getBranches(),
    getTreatmentsIndex(),
    getProfessionals(),
    getHubs(),
  ]);
  return {
    version: "1",
    branches: branchRows.map((b) => ({ slug: b.slug, name: b.shortName, phone: b.phone })),
    hubs: hubRows.map((h) => ({
      slug: h.slug,
      name: h.name,
      treatments: treatmentRows.filter((t) => t.hubId === h.id).map((t) => ({ slug: t.slug, name: t.name })),
    })),
    professionals: pros.map((p) => ({ slug: p.slug!, name: p.name, team: p.team, branches: p.branches.map((b) => b.slug) })),
  };
}
