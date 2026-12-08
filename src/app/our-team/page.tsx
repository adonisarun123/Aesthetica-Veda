import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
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
  const groups = [...new Set(team.map((p) => p.team))];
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
          <nav aria-label="Teams" className="mt-6 flex flex-wrap gap-2">
            {groups.map((g) => (
              <a
                key={g}
                href={`#${g.toLowerCase().replace(/\s+/g, "-")}`}
                className="rounded-full border border-olive bg-white px-4 py-1.5 text-base text-olive-deep no-underline hover:bg-mint"
              >
                {g}
              </a>
            ))}
          </nav>
        </div>
      </div>
      <div className="wrap py-12">
        {groups.map((g) => (
          <section key={g} id={g.toLowerCase().replace(/\s+/g, "-")} aria-labelledby={`${g}-h`} className="mt-12 first:mt-0">
            <h2 id={`${g}-h`} className="text-3xl">
              {g}
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {team
                .filter((p) => p.team === g)
                .map((p) => (
                  <li key={p.slug}>
                    <Link href={`/our-team/${p.slug}`} className="group block no-underline">
                      {p.portrait ? (
                        <Image
                          src={p.portrait.src}
                          alt={p.portrait.alt}
                          width={400}
                          height={400}
                          sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 45vw"
                          className="aspect-square w-full rounded-xl bg-mint object-cover object-top"
                        />
                      ) : (
                        <div className="aspect-square w-full rounded-xl bg-mint" aria-hidden />
                      )}
                      <p className="mt-3 text-xl font-semibold text-olive-deep group-hover:underline">{p.name}</p>
                      {p.qualifications ? <p className="text-base text-muted">{p.qualifications}</p> : null}
                      {p.role ? <p className="mt-1 text-base">{p.role}</p> : null}
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
