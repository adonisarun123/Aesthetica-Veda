import Image from "next/image";
import Link from "next/link";
import { TREATMENTS } from "../../content/catalogue";
import { JsonLd } from "@/components/JsonLd";
import { YouTube } from "@/components/YouTube";
import { getArticles, getBranches, getHubs, getProfessionals, getTreatmentsIndex } from "@/lib/data";
import { displayDate, displayPhone } from "@/lib/format";
import { clinic, graph, organization, webPage, website } from "@/lib/schema-org";

const FEATURED = TREATMENTS.filter((t) => t.featured)
  .map((t) => ({ ...t.featured!, slug: t.slug }))
  .sort((a, b) => a.order - b.order);

export default async function Home() {
  const [hubs, treatments, branches, team, articles] = await Promise.all([
    getHubs(),
    getTreatmentsIndex(),
    getBranches(),
    getProfessionals(),
    getArticles(),
  ]);
  const summaries = new Map(treatments.map((t) => [t.slug, t.summary]));
  const tour = branches.find((b) => b.tourVideoId);

  return (
    <>
      <JsonLd
        data={graph(
          organization(branches),
          website(),
          webPage({ path: "/", name: "Aesthetica Veda" }),
          ...branches.map(clinic),
        )}
      />

      {/* Hero */}
      <section className="overflow-hidden bg-mint/70">
        <div className="wrap grid items-center gap-8 py-12 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <p className="eyebrow">Bengaluru · Whitefield · HRBR Layout · Koramangala</p>
            <h1 className="mt-4 text-[2.6rem] leading-[1.05] md:text-6xl">Comprehensive cosmetic care</h1>
            <p className="mt-5 max-w-xl text-xl text-ink/90">
              Dermatology, hair, dentistry and plastic surgery at three clinics in Bengaluru. Tell us what you would like
              help with and our reception team will call you to arrange a consultation.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact-us#request" className="btn btn-primary">
                Request a consultation
              </Link>
              <Link href="/search" className="btn btn-outline">
                Find a treatment
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md md:max-w-none">
            <Image
              src="/media/hero-portrait.png"
              alt=""
              width={997}
              height={777}
              priority
              sizes="(min-width: 768px) 45vw, 90vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>

      {/* Signature services */}
      <section aria-labelledby="signature-h" className="wrap py-16">
        <p className="eyebrow">Most requested</p>
        <h2 id="signature-h" className="mt-2 text-4xl">
          Our signature services
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED.map((f) => (
            <li key={f.label}>
              <Link
                href={f.href}
                className="group flex h-full flex-col rounded-xl border border-line p-6 no-underline transition hover:border-olive hover:bg-mint/40"
              >
                <h3 className="text-2xl">{f.label}</h3>
                <p className="mt-3 line-clamp-4 text-lg text-ink/85">{summaries.get(f.slug)}</p>
                <span className="mt-auto pt-4 text-[0.9rem] uppercase tracking-[0.2em] text-olive-deep group-hover:underline">
                  Learn more
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Hubs */}
      <section aria-labelledby="hubs-h" className="bg-olive-deep py-16 text-white">
        <div className="wrap">
          <h2 id="hubs-h" className="text-4xl text-white">
            Treatments by area
          </h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {hubs.map((h) => {
              const items = treatments.filter((t) => t.hubId === h.id);
              return (
                <li key={h.slug} className="rounded-xl bg-white/[0.06] p-6 ring-1 ring-white/15">
                  <h3 className="text-3xl text-white">
                    <Link href={`/${h.slug}`} className="text-white underline decoration-white/40">
                      {h.name}
                    </Link>
                  </h3>
                  <p className="mt-2 text-white/85">{h.intro}</p>
                  <p className="mt-4 text-base text-mint">
                    {items
                      .slice(0, 6)
                      .map((t) => t.name)
                      .join(" · ")}
                    {items.length > 6 ? ` and ${items.length - 6} more` : ""}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* What we offer */}
      <section aria-labelledby="offer-h" className="wrap grid gap-10 py-16 md:grid-cols-3">
        <div>
          <p className="eyebrow">What we offer</p>
          <h2 id="offer-h" className="mt-2 text-4xl">
            Care that starts with listening
          </h2>
        </div>
        <div className="md:col-span-2 grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className="text-2xl">Expert care</h3>
            <p className="mt-2">
              We use current technology and equipment to offer advanced cosmetic treatments and procedures, delivered by
              dermatologists, dentists and plastic surgeons.
            </p>
          </div>
          <div>
            <h3 className="text-2xl">Compassionate care</h3>
            <p className="mt-2">
              Cosmetic treatment can feel daunting. We take the time to listen, explain your options and make sure you
              feel comfortable at every visit.
            </p>
          </div>
        </div>
      </section>

      {/* Clinics */}
      <section id="clinics" aria-labelledby="clinics-h" className="bg-mint/60 py-16">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="clinics-h" className="text-4xl">
              Our clinics
            </h2>
            <Link href="/clinics" className="link">
              Compare clinics
            </Link>
          </div>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {branches.map((b) => (
              <li key={b.slug} className="flex flex-col rounded-xl bg-white p-6 shadow-sm">
                <h3 className="text-2xl">{b.shortName}</h3>
                <p className="mt-2 text-ink/85">
                  {[b.floor, b.streetAddress].filter(Boolean).join(", ")}, Bengaluru {b.postalCode}
                </p>
                <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5">
                  <Link href={`/clinics/${b.slug}`} className="link">
                    Clinic details
                  </Link>
                  {b.phone ? (
                    <a href={`tel:${b.phone}`} className="link">
                      Call {displayPhone(b.phone)}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team */}
      <section aria-labelledby="team-h" className="wrap py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="team-h" className="text-4xl">
            Meet our clinicians
          </h2>
          <Link href="/our-team" className="link">
            See the full team
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {team.slice(0, 4).map((p) => (
            <li key={p.slug}>
              <Link href={`/our-team/${p.slug}`} className="group block no-underline">
                {p.portrait ? (
                  <Image
                    src={p.portrait.src}
                    alt={p.portrait.alt}
                    width={400}
                    height={400}
                    sizes="(min-width: 768px) 22vw, 45vw"
                    className="aspect-square w-full rounded-xl bg-mint object-cover object-top"
                  />
                ) : null}
                <p className="mt-3 text-xl font-semibold text-olive-deep group-hover:underline">{p.name}</p>
                <p className="text-base text-muted">{p.team}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Guides */}
      {articles.length ? (
        <section aria-labelledby="guides-h" className="border-t border-line">
          <div className="wrap py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="guides-h" className="text-4xl">
                Patient guides
              </h2>
              <Link href="/blog" className="link">
                All guides
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {articles.slice(0, 3).map((a) => (
                <li key={a.slug}>
                  <p className="eyebrow">{a.category}</p>
                  <h3 className="mt-2 text-2xl">
                    <Link href={`/f/${a.slug}`} className="text-olive-deep no-underline hover:underline">
                      {a.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-base text-muted">{displayDate(a.publishedAt)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Tour */}
      {tour?.tourVideoId ? (
        <section aria-labelledby="tour-h" className="wrap pb-4">
          <h2 id="tour-h" className="text-4xl">
            Clinic tour
          </h2>
          <div className="mt-6 max-w-3xl">
            <YouTube id={tour.tourVideoId} title={`Tour of our ${tour.shortName} clinic`} />
          </div>
        </section>
      ) : null}
    </>
  );
}
