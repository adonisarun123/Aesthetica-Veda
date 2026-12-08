/**
 * Idempotent content seed. Imports the catalogue, roster, branches, guides and
 * pages, upserting by stable keys so request records keep their references.
 *
 *   npm run db:seed
 *
 * Never touches requests, consents, events or the outbox.
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { eq, sql } from "drizzle-orm";
import * as schema from "../src/db/schema.ts";
import { HUBS, TREATMENTS } from "../content/catalogue.ts";
import { BRANCHES } from "../content/branches.ts";
import { TEAM } from "../content/team.ts";
import { PAGES, TERMS_SOURCE } from "../content/pages.ts";
import type { ContentBlock, Faq, TreatmentSection } from "../src/db/schema.ts";

const read = (f: string) => JSON.parse(readFileSync(new URL(`../content/legacy/${f}`, import.meta.url), "utf8"));
const legacyTreatments = read("treatments.json");
const legacyTeam = read("team.json");
const legacyPages = read("pages.json");
const legacyArticles = read("articles.json");

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

const tsToDate = (ts: string | null | undefined) =>
  ts && /^\d{14}$/.test(ts)
    ? new Date(`${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}T${ts.slice(8, 10)}:${ts.slice(10, 12)}:${ts.slice(12, 14)}Z`)
    : null;

// Legacy captions credit clinicians who are held or not on the roster; keep the topic only.
const cleanCaption = (c: string | null) =>
  c ? c.replace(/\s*\|\s*Aesthetica Veda\s*$/i, "").replace(/\s+[-–]\s+Dr\.?\s.*$/i, "").trim() || null : null;

const pool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL });
const db = drizzle(pool, { schema });
const s = schema;

async function main() {
  await db.transaction(async (tx) => {
    /* Hubs */
    const hubIds = new Map<string, string>();
    for (const [i, h] of HUBS.entries()) {
      const [row] = await tx
        .insert(s.hubs)
        .values({ slug: h.slug, name: h.name, intro: h.intro, schemaSpecialty: h.schemaSpecialty, sortOrder: i })
        .onConflictDoUpdate({
          target: s.hubs.slug,
          set: { name: h.name, intro: h.intro, schemaSpecialty: h.schemaSpecialty, sortOrder: i },
        })
        .returning();
      hubIds.set(h.slug, row.id);
    }

    /* Professionals (keyed by name; held people have no slug) */
    const proIds = new Map<string, string>();
    for (const t of TEAM) {
      const legacy = legacyTeam.people.find((p: { heading: string }) => p.heading === t.legacyHeading);
      if (!legacy) throw new Error(`Legacy team entry missing: ${t.legacyHeading}`);
      const paras: string[] = legacy.paragraphs;
      const startIdx = t.bioFrom ? paras.findIndex((x) => x.includes(t.bioFrom!)) : -1;
      const bio =
        startIdx >= 0
          ? [paras[startIdx].slice(paras[startIdx].indexOf(t.bioFrom!)), ...paras.slice(startIdx + 1)]
          : paras;
      const portrait =
        t.status === "published" && t.slug
          ? { src: `/media/team/${t.slug}.png`, alt: `Portrait of ${t.name}` }
          : null;
      const values = {
        slug: t.slug,
        name: t.name,
        team: t.team,
        role: t.role,
        qualifications: t.qualifications,
        bio,
        portrait,
        isPhysician: t.isPhysician,
        status: t.status,
        reviewNote: t.reviewNote,
        sortOrder: t.sortOrder,
        sourceUrl: legacyTeam.source_url,
        updatedAt: new Date(),
      } as const;
      const [existing] = await tx.select({ id: s.professionals.id }).from(s.professionals).where(eq(s.professionals.name, t.name));
      if (existing) {
        await tx.update(s.professionals).set(values).where(eq(s.professionals.id, existing.id));
        proIds.set(t.name, existing.id);
      } else {
        const [row] = await tx.insert(s.professionals).values(values).returning({ id: s.professionals.id });
        proIds.set(t.name, row.id);
      }
    }

    /* Treatments */
    for (const [i, t] of TREATMENTS.entries()) {
      const legacy = legacyTreatments[t.legacyPath];
      if (!legacy) throw new Error(`Legacy treatment missing: ${t.legacyPath}`);
      const captions = new Map<number, string>();
      for (const u of legacy.unmapped as { aid: string; text: string }[]) {
        const m = /^VIDEO_HEADLINE_RENDERED(\d+)$/.exec(u.aid);
        if (m) captions.set(Number(m[1]), u.text);
      }
      const videos = (legacy.videos as { id: string; caption: string | null }[]).map((v, idx) => ({
        id: v.id,
        caption: cleanCaption(captions.get(idx) ?? v.caption ?? null),
      }));
      const sections: TreatmentSection[] = [
        {
          id: t.overviewAnchor ?? "overview",
          heading: t.overviewHeading ?? `About ${t.name.replace(/\s*\(.*\)$/, "").toLowerCase()}`,
          blocks: (legacy.summary as string[]).map((text): ContentBlock => ({ type: "p", text })),
        },
      ];
      if (videos.length) {
        sections.push({
          id: "video",
          heading: videos.length > 1 ? "Videos" : "Video",
          blocks: videos.map((v): ContentBlock => ({ type: "video", id: v.id, caption: v.caption })),
        });
      }
      const usedIds = new Set<string>();
      const faqs: Faq[] = (legacy.faqs as { question: string; answer: string[] }[]).map((f) => {
        let id = slugify(f.question) || "question";
        while (usedIds.has(id)) id += "-2";
        usedIds.add(id);
        return { id, question: f.question, answer: f.answer };
      });
      const values = {
        slug: t.slug,
        hubId: hubIds.get(t.hub)!,
        name: t.name,
        legacyName: t.legacyName,
        summary: (legacy.summary as string[])[0] ?? null,
        sections,
        faqs,
        videoIds: videos.map((v) => v.id),
        synonyms: t.synonyms ?? [],
        schemaType: t.schemaType ?? "MedicalProcedure",
        seoTitle: `${t.name.replace(/\s*\(.*\)$/, "")} in Bengaluru · Aesthetica Veda`,
        seoDescription: legacy.meta_description ?? (legacy.summary as string[])[0] ?? null,
        status: "published" as const,
        indexing: "index" as const,
        featured: Boolean(t.featured),
        sortOrder: i,
        sourceUrl: legacy.source_url,
        sourceHash: legacy.html_sha256,
        capturedAt: tsToDate(legacy.snapshot),
        updatedAt: new Date(),
      };
      await tx.insert(s.treatments).values(values).onConflictDoUpdate({ target: s.treatments.slug, set: values });
    }

    /* Branches and weekly hours */
    for (const b of BRANCHES) {
      const { hours, ...rest } = b;
      const values = { ...rest, updatedAt: new Date() };
      const [row] = await tx
        .insert(s.branches)
        .values(values)
        .onConflictDoUpdate({ target: s.branches.slug, set: values })
        .returning({ id: s.branches.id });
      await tx.delete(s.branchHours).where(eq(s.branchHours.branchId, row.id));
      if (hours.length) {
        await tx.insert(s.branchHours).values(hours.map(([day, opens, closes]) => ({ branchId: row.id, day, opens, closes })));
      }
    }

    /* Guides (articles). Only the five recovered from the archive; others stay absent. */
    for (const a of Object.values(legacyArticles) as {
      slug: string;
      category: string;
      title: string;
      date: string | null;
      author: string | null;
      sections: { heading: string | null; blocks: ContentBlock[] }[];
      archive_url: string;
      html_sha256: string;
      snapshot: string;
    }[]) {
      const used = new Set<string>();
      const body: TreatmentSection[] = a.sections.map((sec, idx) => {
        let id = sec.heading ? slugify(sec.heading) : idx === 0 ? "introduction" : `part-${idx + 1}`;
        while (used.has(id)) id += "-2";
        used.add(id);
        return { id, heading: sec.heading ?? "", blocks: sec.blocks };
      });
      const firstPara = body.flatMap((x) => x.blocks).find((b) => b.type === "p") as { text: string } | undefined;
      const authorName = a.author?.replace(/^Dr\.\s*/, "Dr ") ?? null;
      const authorId = authorName ? (proIds.get(authorName) ?? null) : null;
      const published = a.date ? new Date(`${a.date} 12:00 GMT+0530`) : null;
      const title = a.title === a.title.toUpperCase() ? a.title.replace(/\w\S*/g, (w) => w[0] + w.slice(1).toLowerCase()) : a.title;
      const values = {
        slug: a.slug,
        title,
        excerpt: firstPara ? firstPara.text.slice(0, 220).replace(/\s+\S*$/, "") + "…" : null,
        body,
        category: a.category,
        authorId,
        publishedAt: published,
        modifiedAt: published,
        status: "published" as const,
        indexing: "noindex" as const, // workbook: "On approval"
        sourceUrl: a.archive_url,
        sourceHash: a.html_sha256,
        capturedAt: tsToDate(a.snapshot),
        updatedAt: new Date(),
      };
      await tx.insert(s.articles).values(values).onConflictDoUpdate({ target: s.articles.slug, set: values });
    }

    /* Pages */
    const terms = legacyPages[TERMS_SOURCE];
    const termsSections: TreatmentSection[] = [];
    let cur: TreatmentSection = { id: "introduction", heading: "", blocks: [] };
    termsSections.push(cur);
    let pendingJoin = "";
    for (const blk of terms.blocks as { tag: string; text?: string }[]) {
      if (!blk.text || blk.tag === "h1") continue;
      if (blk.tag === "h2") {
        cur = { id: slugify(blk.text.replace(/^\d+\.\s*/, "")), heading: blk.text, blocks: [] };
        termsSections.push(cur);
        continue;
      }
      // The legacy page split one sentence around the bracketed site address.
      if (blk.text.endsWith("[")) {
        pendingJoin = blk.text.slice(0, -1);
        continue;
      }
      const text = pendingJoin ? `${pendingJoin}${blk.text.replace("]", "")}` : blk.text;
      pendingJoin = "";
      cur.blocks.push({ type: "p", text });
    }
    const allPages = [
      ...PAGES,
      {
        path: "/terms-and-conditions",
        title: "Terms and Conditions",
        seoTitle: "Terms and Conditions · Aesthetica Veda",
        seoDescription: "Terms governing the use of the Aesthetica Veda website, payments, delivery and returns.",
        sections: termsSections,
        sourceUrl: terms.source_url,
      },
    ];
    for (const pg of allPages) {
      const values = {
        path: pg.path,
        title: pg.title,
        sections: pg.sections,
        seoTitle: pg.seoTitle,
        seoDescription: pg.seoDescription,
        status: "published" as const,
        indexing: "index" as const,
        sourceUrl: pg.sourceUrl ?? null,
        sourceHash: pg.path === "/terms-and-conditions" ? terms.html_sha256 : null,
        updatedAt: new Date(),
      };
      await tx.insert(s.pages).values(values).onConflictDoUpdate({ target: s.pages.path, set: values });
    }

    /* Products: names only, held until the seller verifies the catalogue (PRD section 17). */
    const products = [
      { slug: "compression-garments---ud-41", name: "Compression Garments – UD 41" },
      { slug: "cicatrix-scar-reducing-cream-30ml", name: "Cicatrix Scar Reducing Cream 30ml" },
      { slug: "l3tx-cap", name: "L3TX Cap" },
    ];
    for (const prod of products) {
      const values = { ...prod, status: "held" as const, sourceUrl: `https://aestheticaveda.com/shop/ols/products/${prod.slug}`, updatedAt: new Date() };
      await tx.insert(s.products).values(values).onConflictDoUpdate({ target: s.products.slug, set: values });
    }

    /* Redirect register (mirrors src/lib/legacy-redirects.ts, used for audits). */
    const { LEGACY_REDIRECTS } = await import("../src/lib/legacy-redirects.ts");
    for (const r of LEGACY_REDIRECTS) {
      await tx
        .insert(s.redirects)
        .values({ source: r.source, target: r.target, statusCode: 308, reason: r.reason })
        .onConflictDoUpdate({ target: s.redirects.source, set: { target: r.target, reason: r.reason } });
    }

    await tx.insert(s.auditLog).values({
      actor: "seed-script",
      operation: "seed",
      entity: "content",
      reason: `Legacy import ${createHash("sha256").update(JSON.stringify(TREATMENTS)).digest("hex").slice(0, 12)}`,
    });
  });

  const counts = await db.execute(sql`
    select
      (select count(*) from treatments where status = 'published') as treatments,
      (select count(*) from professionals where status = 'published') as professionals_published,
      (select count(*) from professionals where status = 'held') as professionals_held,
      (select count(*) from branches where status = 'published') as branches_published,
      (select count(*) from articles) as articles,
      (select count(*) from pages) as pages,
      (select count(*) from redirects) as redirects`);
  console.log(counts.rows[0]);
  await pool.end();
}

main().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
