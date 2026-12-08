import type { MetadataRoute } from "next";
import { getBranches, getHubs, getPage, getProfessionals, getTreatmentsIndex } from "@/lib/data";
import { abs } from "@/lib/site";

/*
 * One sitemap replaces the four legacy files (PRD section 27). It lists only
 * published, indexable pages: guides awaiting editorial approval (noindex) and
 * held records are left out.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [hubs, treatments, branches, team] = await Promise.all([
    getHubs(),
    getTreatmentsIndex(),
    getBranches(),
    getProfessionals(),
  ]);
  const pages = (
    await Promise.all(["/about", "/privacy-policy", "/terms-and-conditions", "/editorial-policy", "/careers"].map(getPage))
  ).filter((p) => p && p.indexing === "index");
  return [
    { url: abs("/"), changeFrequency: "weekly", priority: 1 },
    ...hubs.map((h) => ({ url: abs(`/${h.slug}`), priority: 0.8 })),
    ...treatments.map((t) => ({ url: abs(`/${t.slug}`), priority: 0.7 })),
    { url: abs("/clinics"), priority: 0.8 },
    ...branches.map((b) => ({ url: abs(`/clinics/${b.slug}`), lastModified: b.updatedAt, priority: 0.8 })),
    { url: abs("/our-team"), priority: 0.6 },
    ...team.map((p) => ({ url: abs(`/our-team/${p.slug}`), lastModified: p.updatedAt, priority: 0.5 })),
    { url: abs("/contact-us"), priority: 0.7 },
    { url: abs("/patient-resources"), priority: 0.5 },
    { url: abs("/blog"), priority: 0.4 },
    { url: abs("/shop"), priority: 0.2 },
    ...pages.map((p) => ({ url: abs(p!.path), lastModified: p!.updatedAt, priority: 0.3 })),
  ];
}
