import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClinicFacts } from "@/components/ClinicFacts";
import { CopyButton } from "@/components/CopyButton";
import { JsonLd } from "@/components/JsonLd";
import { YouTube } from "@/components/YouTube";
import { getBranch, getBranches, getHubs } from "@/lib/data";
import { directionsUrl, displayDate, oneLineAddress, weeklyHours } from "@/lib/format";
import { breadcrumbs, clinic, graph, webPage } from "@/lib/schema-org";
import { CtaBand } from "@/components/CtaBand";

export async function generateStaticParams() {
  const branches = await getBranches();
  return branches.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/clinics/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBranch(slug);
  if (!data) return {};
  const b = data.branch;
  return {
    title: `Skin, Hair, Dental & Plastic Surgery Clinic in ${b.shortName}, Bengaluru · Aesthetica Veda`,
    description: `Address, phone, hours and directions for Aesthetica Veda ${b.shortName}. Dermatology, dentistry and plastic surgery in ${b.locality}, Bengaluru.`,
    alternates: { canonical: `/clinics/${slug}` },
  };
}

export default async function ClinicPage({ params }: PageProps<"/clinics/[slug]">) {
  const { slug } = await params;
  const data = await getBranch(slug);
  if (!data) notFound();
  const { branch: b, exceptions, team } = data;
  const hubs = await getHubs();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Clinics", path: "/clinics" },
    { name: b.shortName, path: `/clinics/${slug}` },
  ];

  return (
    <>
      <JsonLd data={graph(webPage({ path: `/clinics/${slug}`, name: b.name }), clinic(b), breadcrumbs(crumbs))} />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-5xl">Aesthetica Veda {b.shortName}</h1>
          {b.aliases.length ? <p className="mt-2 text-lg text-muted">Also known as {b.aliases.join(", ")}</p> : null}
          {b.story ? <p className="mt-4 max-w-2xl text-xl">{b.story}</p> : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/contact-us?clinic=${b.slug}#request`} className="btn btn-primary">
              Request at {b.shortName}
            </Link>
            {b.phone ? (
              <a href={`tel:${b.phone}`} className="btn btn-outline">
                Call the clinic
              </a>
            ) : null}
            <a href={directionsUrl(b)} className="btn btn-outline" target="_blank" rel="noopener">
              Get directions
            </a>
          </div>
        </div>
      </div>

      <div className="wrap py-12">
        <section aria-labelledby="visit-h">
          <h2 id="visit-h" className="text-3xl">
            Visit
          </h2>
          <div className="mt-5">
            <ClinicFacts b={b} />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <CopyButton text={`Aesthetica Veda ${b.shortName}, ${oneLineAddress(b)}`} />
            <a href={directionsUrl(b)} className="btn btn-outline" target="_blank" rel="noopener">
              Open in Maps
            </a>
          </div>
          {b.hours.length ? (
            <div className="mt-8 max-w-md">
              <h3 className="text-2xl">Opening hours</h3>
              <table className="mt-3 w-full text-left">
                <caption className="sr-only">Opening hours for each day of the week</caption>
                <tbody className="divide-y divide-line">
                  {weeklyHours(b.hours).map((r) => (
                    <tr key={r.day}>
                      <th scope="row" className="py-2 pr-4 font-normal">
                        {r.day}
                      </th>
                      <td className="py-2 text-right">{r.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {exceptions.length ? (
            <div className="mt-6 rounded-lg border-l-4 border-sage bg-mint/40 p-4">
              <p className="font-semibold">Upcoming changes to hours</p>
              <ul className="mt-1">
                {exceptions.map((e) => (
                  <li key={e.id}>
                    {displayDate(e.onDate)}: {e.closed ? "Closed" : `${e.opens} – ${e.closes}`}
                    {e.note ? ` (${e.note})` : ""}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section aria-labelledby="services-h" className="mt-12">
          <h2 id="services-h" className="text-3xl">
            Services
          </h2>
          <p className="mt-2 max-w-2xl">
            Treatments are offered by visiting specialists. Reception will confirm the clinician and day for your visit.
          </p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {hubs.map((h) => (
              <li key={h.slug}>
                <Link href={`/${h.slug}`} className="rounded-full border border-olive px-4 py-1.5 text-olive-deep no-underline hover:bg-mint">
                  {h.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {team.length ? (
          <section aria-labelledby="team-h" className="mt-12">
            <h2 id="team-h" className="text-3xl">
              Clinicians at {b.shortName}
            </h2>
            <ul className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
              {team.map(({ pro, link }) => (
                <li key={pro.id}>
                  <Link href={`/our-team/${pro.slug}`} className="group block no-underline">
                    {pro.portrait ? (
                      <Image
                        src={pro.portrait.src}
                        alt={pro.portrait.alt}
                        width={300}
                        height={300}
                        className="aspect-square w-full rounded-xl bg-mint object-cover object-top"
                      />
                    ) : null}
                    <p className="mt-2 text-lg font-semibold text-olive-deep group-hover:underline">{pro.name}</p>
                    {link.consultingNote ? <p className="text-base text-muted">{link.consultingNote}</p> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {b.tourVideoId ? (
          <section aria-labelledby="tour-h" className="mt-12 max-w-3xl">
            <h2 id="tour-h" className="text-3xl">
              Clinic tour
            </h2>
            <div className="mt-5">
              <YouTube id={b.tourVideoId} title={`Tour of our ${b.shortName} clinic`} />
            </div>
          </section>
        ) : null}

        <CtaBand
          title={`Visit us at ${b.shortName}`}
          text="Send a request for this clinic and reception will call you to confirm a date, time and clinician."
          primary={{ href: `/contact-us?clinic=${b.slug}#request`, label: `Request at ${b.shortName}` }}
          secondary={{ href: "/patient-resources", label: "Prepare for your visit" }}
        />
      </div>
    </>
  );
}
