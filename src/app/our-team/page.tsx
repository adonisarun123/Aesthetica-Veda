import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TeamDirectory } from "@/components/TeamDirectory";
import { getProfessionals } from "@/lib/data";
import { breadcrumbs, graph, webPage } from "@/lib/schema-org";

export const metadata: Metadata = {
  title: "Our Team · Dermatologists, Dentists & Plastic Surgeons · Aesthetica Veda",
  description:
    "Meet the dermatologists, dentists, plastic surgeons and specialists who consult at Aesthetica Veda clinics in Bengaluru.",
  alternates: { canonical: "/our-team" },
};

export default async function TeamPage() {
  const team = await getProfessionals();
  const seen = new Map<string, string>();
  for (const p of team) for (const b of p.branches) seen.set(b.slug, b.name);
  const clinics = [...seen].map(([slug, name]) => ({ slug, name }));
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Our team", path: "/our-team" },
  ];
  return (
    <>
      <JsonLd data={graph(webPage({ path: "/our-team", name: "Our team", type: "CollectionPage" }), breadcrumbs(crumbs))} />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-5xl">Our team</h1>
          <p className="mt-4 max-w-2xl text-xl">
            Our clinicians consult across our Bengaluru clinics. Reception will confirm who is available at the clinic
            you choose.
          </p>
        </div>
      </div>
      <div className="wrap py-10 md:py-12">
        <TeamDirectory
          team={team.map((p) => ({
            slug: p.slug!,
            name: p.name,
            team: p.team,
            qualifications: p.qualifications,
            role: p.role,
            portrait: p.portrait,
            branches: p.branches,
          }))}
          clinics={clinics}
        />
        <div className="mt-14 flex flex-col items-start gap-4 rounded-2xl bg-olive-deep p-8 text-white md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl text-white">Not sure who to see?</h2>
            <p className="mt-2 text-white/85">Tell us what you need and reception will match you with the right clinician.</p>
          </div>
          <Link href="/contact-us#request" className="btn border-2 border-white bg-white text-olive-deep hover:bg-mint">
            Request a consultation
          </Link>
        </div>
      </div>
    </>
  );
}
