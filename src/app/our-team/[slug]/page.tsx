import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { getProfessional, getProfessionals } from "@/lib/data";
import { breadcrumbs, graph, person, profilePage } from "@/lib/schema-org";

export async function generateStaticParams() {
  const team = await getProfessionals();
  return team.map((p) => ({ slug: p.slug! }));
}

export async function generateMetadata({ params }: PageProps<"/our-team/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProfessional(slug);
  if (!data) return {};
  const { pro } = data;
  return {
    title: `${pro.name}${pro.role ? `, ${pro.role.split(" · ")[0]}` : ""} · Aesthetica Veda`,
    description: pro.bio[0]?.slice(0, 160),
    alternates: { canonical: `/our-team/${slug}` },
  };
}

export default async function ProfessionalPage({ params }: PageProps<"/our-team/[slug]">) {
  const { slug } = await params;
  const data = await getProfessional(slug);
  if (!data) notFound();
  const { pro, reviewed, offered, written } = data;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Our team", path: "/our-team" },
    { name: pro.name, path: `/our-team/${slug}` },
  ];
  const services = [...new Map([...offered, ...reviewed].map((s) => [s.slug, s])).values()];

  return (
    <>
      <JsonLd data={graph(profilePage(pro), person(pro), breadcrumbs(crumbs))} />
      <div className="wrap py-10 md:py-14">
        <Breadcrumbs items={crumbs} />
        <div className="mt-8 grid gap-10 md:grid-cols-[18rem_1fr]">
          <div>
            {pro.portrait ? (
              <Image
                src={pro.portrait.src}
                alt={pro.portrait.alt}
                width={576}
                height={576}
                priority
                sizes="(min-width: 768px) 18rem, 90vw"
                className="aspect-square w-full rounded-xl bg-mint object-cover object-top"
              />
            ) : null}
          </div>
          <div>
            <p className="eyebrow">{pro.team}</p>
            <h1 className="mt-2 text-5xl">{pro.name}</h1>
            {pro.qualifications ? <p className="mt-3 text-xl text-muted">{pro.qualifications}</p> : null}
            {pro.role ? <p className="mt-1 text-xl">{pro.role}</p> : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/contact-us?clinician=${pro.slug}#request`} className="btn btn-primary">
                Request with {pro.name}
              </Link>
              <button type="button" data-open-contact className="btn btn-outline">
                Call a clinic
              </button>
            </div>

            <div className="prose-av mt-8">
              {pro.bio.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {pro.branches.length ? (
              <section className="mt-10" aria-labelledby="where-h">
                <h2 id="where-h" className="text-3xl">
                  Where {pro.name.split(" ").slice(0, 2).join(" ")} consults
                </h2>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {pro.branches.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/clinics/${b.slug}`} className="link">
                        {b.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {services.length ? (
              <section className="mt-10" aria-labelledby="services-h">
                <h2 id="services-h" className="text-3xl">
                  Treatments
                </h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {services.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/${s.slug}`} className="link">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {written.length ? (
              <section className="mt-10" aria-labelledby="written-h">
                <h2 id="written-h" className="text-3xl">
                  Guides by {pro.name}
                </h2>
                <ul className="mt-3 space-y-2">
                  {written.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/f/${a.slug}`} className="link">
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div className="mt-10 rounded-xl bg-mint/60 p-6">
              <h2 className="text-2xl">Request a consultation</h2>
              <p className="mt-2">
                Tell us you would like to see {pro.name}. Reception will call to confirm availability, clinic and time.
              </p>
              <Link href={`/contact-us?clinician=${pro.slug}#request`} className="btn btn-primary mt-4">
                Request with {pro.name.replace(/^Dr\s+/, "Dr ")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
