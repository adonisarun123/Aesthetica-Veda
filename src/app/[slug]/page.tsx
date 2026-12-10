import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FaqList, OnThisPage, Sections } from "@/components/Blocks";
import { JsonLd } from "@/components/JsonLd";
import { getArticles, getBranches, getHub, getHubs, getPublishedTreatmentSlugs, getTreatment } from "@/lib/data";
import { CENTRAL_EMAIL } from "@/lib/site";
import { displayDate, displayPhone } from "@/lib/format";
import { breadcrumbs, graph, hubPage, treatmentPage } from "@/lib/schema-org";
import { InlineCta } from "@/components/CtaBand";

/*
 * Root-level slugs serve two templates (PRD section 11): the four treatment
 * hubs (/skin, /hair, /plastic-surgery, /dental) and every treatment page,
 * which keep the previous site's flat URLs.
 */

export async function generateStaticParams() {
  const [hubs, slugs] = await Promise.all([getHubs(), getPublishedTreatmentSlugs()]);
  return [...hubs.map((h) => ({ slug: h.slug })), ...slugs.map((slug) => ({ slug }))];
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const hub = await getHub(slug);
  if (hub) {
    return {
      title: `${hub.hub.name} Treatments in Bengaluru · Aesthetica Veda`,
      description: hub.hub.intro,
      alternates: { canonical: `/${slug}` },
    };
  }
  const data = await getTreatment(slug);
  if (!data) return {};
  const t = data.treatment;
  return {
    title: t.seoTitle ?? t.name,
    description: t.seoDescription,
    alternates: { canonical: `/${slug}` },
    robots: t.indexing === "noindex" ? { index: false, follow: true } : undefined,
    openGraph: { title: t.seoTitle ?? t.name, description: t.seoDescription ?? undefined, url: `/${slug}` },
  };
}

export default async function SlugPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const hub = await getHub(slug);
  if (hub) return <HubView data={hub} />;
  const data = await getTreatment(slug);
  if (!data) notFound();
  return <TreatmentView data={data} />;
}

async function HubView({ data }: { data: NonNullable<Awaited<ReturnType<typeof getHub>>> }) {
  const { hub, treatments } = data;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: hub.name, path: `/${hub.slug}` },
  ];
  return (
    <>
      <JsonLd data={graph(hubPage(hub), breadcrumbs(crumbs))} />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-5xl">{hub.name} treatments</h1>
          <p className="mt-4 max-w-2xl text-xl">{hub.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/contact-us#request" className="btn btn-primary">
              Request a consultation
            </Link>
            <button type="button" data-open-contact className="btn btn-outline">
              Call a clinic
            </button>
          </div>
        </div>
      </div>
      <div className="wrap py-12">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {treatments.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/${t.slug}`}
                className="card-lift group flex h-full flex-col rounded-2xl border border-line bg-white p-6 no-underline hover:border-olive"
              >
                <h2 className="text-2xl">{t.name}</h2>
                {t.summary ? <p className="mt-2 line-clamp-3 text-ink/85">{t.summary}</p> : null}
                <span className="mt-auto pt-4 text-[0.9rem] uppercase tracking-[0.2em] text-olive-deep group-hover:underline">
                  Read more
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <RequestBand label={`${hub.name.toLowerCase()} treatment`} />
      </div>
    </>
  );
}

async function TreatmentView({ data }: { data: NonNullable<Awaited<ReturnType<typeof getTreatment>>> }) {
  const { treatment: t, hub, reviewer, offerings, related } = data;
  const [branches, articles] = await Promise.all([getBranches(), getArticles()]);
  const guides = articles.filter((a) => a.category && (HUB_GUIDES[hub.slug] ?? []).includes(a.category)).slice(0, 3);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: hub.name, path: `/${hub.slug}` },
    { name: t.name, path: `/${t.slug}` },
  ];
  const shown = withoutLead(t.sections, t.summary);
  const index = [
    ...shown.filter((s) => s.heading).map((s) => ({ id: s.id, label: s.heading })),
    ...(t.faqs.length ? [{ id: "faqs", label: "Frequently asked questions" }] : []),
    { id: "find-care", label: "Where to get this treatment" },
  ];
  const offeredAt = new Map(offerings.map((o) => [o.branch.slug, o]));

  return (
    <>
      <JsonLd data={graph(treatmentPage(t, hub, reviewer), breadcrumbs(crumbs))} />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-[2.5rem] leading-tight md:text-5xl">{t.name}</h1>
          {t.summary ? (
            <p id={leadAnchor(t.sections, shown)} className="mt-4 max-w-3xl text-xl">
              {t.summary}
            </p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/contact-us?treatment=${t.slug}#request`} className="btn btn-primary">
              Request a consultation
            </Link>
            <button type="button" data-open-contact className="btn btn-outline">
              Call a clinic
            </button>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base text-olive-deep">
            <li className="flex items-center gap-2">
              <Dot /> {offerings.length ? `Offered at ${new Set(offerings.map((o) => o.branch.slug)).size} of our clinics` : `Ask at any of our ${branches.length} Bengaluru clinics`}
            </li>
            <li className="flex items-center gap-2">
              <Dot /> Consultation with a {hub.slug === "dental" ? "dentist" : hub.slug === "plastic-surgery" ? "plastic surgeon" : "specialist"}
            </li>
            <li className="flex items-center gap-2">
              <Dot /> Reception calls you back to confirm
            </li>
          </ul>
          {t.lastReviewed && reviewer?.slug ? (
            <p className="mt-6 text-base text-muted">
              Clinically reviewed by{" "}
              <Link href={`/our-team/${reviewer.slug}`} className="link">
                {reviewer.name}
              </Link>{" "}
              on {displayDate(t.lastReviewed)}.
            </p>
          ) : null}
        </div>
      </div>

      <div className="wrap grid gap-10 py-12 lg:grid-cols-[1fr_18rem]">
        <article>
          <Sections sections={shown} title={t.name} />
          <InlineCta
            text={`Wondering if ${t.name.toLowerCase()} is right for you?`}
            href={`/contact-us?treatment=${t.slug}#request`}
            label="Ask a specialist"
          />
          <FaqList faqs={t.faqs} />

          <section id="find-care" aria-labelledby="find-care-h" className="mt-12">
            <h2 id="find-care-h" className="text-3xl">
              Where to get this treatment
            </h2>
            {offerings.length === 0 ? (
              <p className="mt-3 max-w-2xl">
                Our reception team will confirm which clinic and clinician can see you for {t.name.toLowerCase()}. Choose
                the clinic most convenient for you, or let us help you choose.
              </p>
            ) : null}
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {branches
                .filter((b) => offerings.length === 0 || offeredAt.has(b.slug))
                .map((b) => (
                  <li key={b.slug} className="rounded-xl border border-line p-5">
                    <h3 className="text-2xl">{b.shortName}</h3>
                    {offeredAt.get(b.slug)?.pro ? (
                      <p className="mt-1 text-base text-muted">With {offeredAt.get(b.slug)!.pro!.name}</p>
                    ) : null}
                    <div className="mt-3 flex flex-col gap-2">
                      <Link href={`/contact-us?clinic=${b.slug}&treatment=${t.slug}#request`} className="link">
                        Request at {b.shortName}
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
          </section>

          <p className="mt-10 max-w-2xl rounded-lg border-l-4 border-sage bg-mint/40 p-4 text-base">
            This page is general information and does not replace a consultation. Suitability, risks and results vary
            from person to person and are discussed with you by a clinician.
          </p>

          {guides.length ? (
            <section aria-labelledby="guides-h" className="mt-12">
              <h2 id="guides-h" className="text-3xl">
                Related guides
              </h2>
              <ul className="mt-5 grid gap-4 md:grid-cols-3">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/f/${g.slug}`} className="card-lift block h-full rounded-xl border border-line p-5 no-underline hover:border-olive">
                      <p className="eyebrow">{g.category}</p>
                      <p className="mt-2 text-xl font-semibold text-olive-deep">{g.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <p className="mt-10 text-base text-muted">
            Spotted something wrong on this page?{" "}
            <a
              href={`mailto:${CENTRAL_EMAIL}?subject=${encodeURIComponent(`Correction: ${t.name} page`)}`}
              className="underline"
            >
              Report an error
            </a>
            .
          </p>
        </article>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl bg-olive-deep p-6 text-white">
            <p className="text-xs uppercase tracking-[0.2em] text-mint">Book a consultation</p>
            <p className="mt-2 text-2xl font-semibold leading-tight text-white">Talk to a clinician about {t.name.toLowerCase()}</p>
            <Link
              href={`/contact-us?treatment=${t.slug}#request`}
              className="btn mt-5 w-full border-2 border-white bg-white text-olive-deep hover:bg-mint"
            >
              Request a call back
            </Link>
            <button type="button" data-open-contact className="btn mt-2 w-full border-2 border-white/60 text-white hover:bg-white/10">
              Call a clinic
            </button>
          </div>
          <OnThisPage items={index} />
          {related.length ? (
            <nav aria-label={`Other ${hub.name.toLowerCase()} treatments`} className="rounded-lg border border-line p-5">
              <p className="eyebrow">More {hub.name.toLowerCase()} treatments</p>
              <ul className="mt-2 space-y-1.5">
                {related.slice(0, 8).map((r) => (
                  <li key={r.slug}>
                    <Link href={`/${r.slug}`} className="link">
                      {r.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`/${hub.slug}`} className="mt-3 inline-block text-base text-muted underline">
                All {hub.name.toLowerCase()} treatments
              </Link>
            </nav>
          ) : null}
        </aside>
      </div>
    </>
  );
}

/** Guide categories that belong with each treatment area. */
const HUB_GUIDES: Record<string, string[]> = {
  skin: ["acne", "skincare"],
  hair: ["hair"],
  dental: ["dental"],
  "plastic-surgery": [],
};

function Dot() {
  return <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-sage" />;
}

/** The opening answer is shown in the page header; avoid repeating it below. */
function withoutLead(sections: { id: string; heading: string; blocks: import("@/db/schema").ContentBlock[] }[], summary: string | null) {
  if (!summary || !sections.length) return sections;
  const [first, ...rest] = sections;
  const blocks = first.blocks.filter((b, i) => !(i === 0 && b.type === "p" && b.text === summary));
  return blocks.length ? [{ ...first, blocks }, ...rest] : rest;
}

/** Anchor of an overview section folded into the header, so old links such as #clear-aligners still land. */
function leadAnchor(sections: { id: string; blocks: unknown[] }[], shown: { id: string }[]) {
  const first = sections[0];
  return first && !shown.some((s) => s.id === first.id) ? first.id : undefined;
}

function RequestBand({ label }: { label: string }) {
  return (
    <div className="mt-12 flex flex-col items-start gap-4 rounded-xl bg-olive-deep p-8 text-white md:flex-row md:items-center md:justify-between">
      <div>
        <h2 className="text-3xl text-white">Not sure which {label} is right for you?</h2>
        <p className="mt-2 text-white/85">Request a consultation and a clinician will talk through your options.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/contact-us#request" className="btn border-2 border-white bg-white text-olive-deep hover:bg-mint">
          Request a consultation
        </Link>
        <button type="button" data-open-contact className="btn border-2 border-white/60 text-white hover:bg-white/10">
          Call a clinic
        </button>
      </div>
    </div>
  );
}
