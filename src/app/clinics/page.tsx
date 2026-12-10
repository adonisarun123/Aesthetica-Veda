import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClinicFacts } from "@/components/ClinicFacts";
import { JsonLd } from "@/components/JsonLd";
import { getBranches } from "@/lib/data";
import { directionsUrl } from "@/lib/format";
import { breadcrumbs, clinic, graph, webPage } from "@/lib/schema-org";
import { CtaBand, InlineCta } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Our Clinics in Whitefield, HRBR Layout & Koramangala · Aesthetica Veda",
  description: "Addresses, phone numbers and hours for Aesthetica Veda clinics in Bengaluru.",
  alternates: { canonical: "/clinics" },
};

export default async function ClinicsPage() {
  const branches = await getBranches();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Clinics", path: "/clinics" },
  ];
  return (
    <>
      <JsonLd
        data={graph(webPage({ path: "/clinics", name: "Clinics", type: "CollectionPage" }), breadcrumbs(crumbs), ...branches.map(clinic))}
      />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-5xl">Our clinics</h1>
          <p className="mt-4 max-w-2xl text-xl">
            Three clinics across Bengaluru. Call the clinic you would like to visit, or send a request and reception will
            call you back.
          </p>
        </div>
      </div>
      <div id="call" className="wrap space-y-8 py-12">
        {branches.map((b) => (
          <section key={b.slug} aria-labelledby={`${b.slug}-h`} className="rounded-xl border border-line p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id={`${b.slug}-h`} className="text-3xl">
                {b.shortName}
              </h2>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <Link href={`/clinics/${b.slug}`} className="link">
                  Clinic details
                </Link>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={`/contact-us?clinic=${b.slug}#request`} className="btn btn-primary">
                Request at {b.shortName}
              </Link>
              {b.phone ? (
                <a href={`tel:${b.phone}`} className="btn btn-outline">
                  Call {b.shortName}
                </a>
              ) : null}
              <a href={directionsUrl(b)} className="btn btn-outline" target="_blank" rel="noopener">
                Directions
              </a>
            </div>
            <div className="mt-5">
              <ClinicFacts b={b} />
            </div>
          </section>
        ))}
        <CtaBand
          className="mt-4"
          title="Not sure which clinic suits you?"
          text="Choose “Help me choose” on the request form and reception will suggest the clinic and clinician that fit your needs."
          primary={{ href: "/contact-us?clinic=help#request", label: "Help me choose" }}
          secondary={{ href: "/our-team", label: "Meet our clinicians" }}
        />
      </div>
    </>
  );
}
