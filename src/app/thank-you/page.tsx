import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CtaBand } from "@/components/CtaBand";
import { getArticles, getBranches, getTreatmentsIndex } from "@/lib/data";
import { directionsUrl, displayPhone } from "@/lib/format";

export const metadata: Metadata = {
  title: "Thank You · Aesthetica Veda",
  robots: { index: false, follow: false },
};

/*
 * Every successful consultation request lands here. The reference comes from
 * the query string and is only displayed, never looked up, so this page
 * reveals nothing about any request.
 */

const REF = /^AV-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

export default function ThankYouPage({ searchParams }: PageProps<"/thank-you">) {
  return (
    <Suspense fallback={<Shell />}>
      <ThankYou searchParams={searchParams} />
    </Suspense>
  );
}

function Shell({ children }: { children?: React.ReactNode }) {
  return (
    <div className="bg-mint/60">
      <div className="wrap py-14 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span aria-hidden className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-olive text-white">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M5 12l5 5 9-10" />
            </svg>
          </span>
          <h1 className="mt-6 text-5xl">Thank you, we have your request</h1>
          {children}
        </div>
      </div>
    </div>
  );
}

async function ThankYou({ searchParams }: { searchParams: PageProps<"/thank-you">["searchParams"] }) {
  const sp = await searchParams;
  const ref = typeof sp.ref === "string" && REF.test(sp.ref) ? sp.ref : null;
  const [branches, treatments, articles] = await Promise.all([getBranches(), getTreatmentsIndex(), getArticles()]);
  const clinic = branches.find((b) => b.slug === sp.clinic);
  const treatment = treatments.find((t) => t.slug === sp.treatment);
  const related = treatment ? treatments.filter((t) => t.hubId === treatment.hubId && t.slug !== treatment.slug).slice(0, 3) : [];

  return (
    <>
      <Shell>
        {ref ? (
          <p className="mt-5 text-xl">
            Your reference is <strong className="font-semibold tracking-wider">{ref}</strong>. Please keep it handy.
          </p>
        ) : null}
        <p className="mt-4 text-lg">
          Our reception team will call you to arrange your consultation
          {treatment ? <> for {treatment.name.toLowerCase()}</> : null}
          {clinic ? <> at {clinic.shortName}</> : null}. This is a request, not a booked appointment: the date and time
          are confirmed on the call.
        </p>
      </Shell>

      <div className="wrap py-14">
        <h2 className="text-center text-4xl">What happens next</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            ["We call you", "Reception calls at the time you chose to understand what you need."],
            ["We confirm your visit", "We agree the clinic, clinician, date and time with you on the call."],
            ["You meet your clinician", "Bring any reports and questions. There is no pressure to decide on the day."],
          ].map(([h, p], i) => (
            <li key={h} className="rounded-2xl border border-line p-6">
              <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-olive font-semibold text-white">
                {i + 1}
              </span>
              <h3 className="mt-4 text-2xl">{h}</h3>
              <p className="mt-2">{p}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <section aria-labelledby="sooner-h" className="rounded-2xl bg-mint/50 p-6">
            <h2 id="sooner-h" className="text-3xl">
              Need to talk sooner?
            </h2>
            {clinic?.phone ? (
              <>
                <p className="mt-2">Call {clinic.shortName} and mention your reference.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={`tel:${clinic.phone}`} className="btn btn-primary">
                    Call {displayPhone(clinic.phone)}
                  </a>
                  <a href={directionsUrl(clinic)} className="btn btn-outline" target="_blank" rel="noopener">
                    Directions
                  </a>
                </div>
              </>
            ) : (
              <>
                <p className="mt-2">Call any of our clinics and mention your reference.</p>
                <button type="button" data-open-contact className="btn btn-primary mt-4">
                  Call a clinic
                </button>
              </>
            )}
          </section>
          <section aria-labelledby="prep-h" className="rounded-2xl border border-line p-6">
            <h2 id="prep-h" className="text-3xl">
              Prepare for your visit
            </h2>
            <p className="mt-2">What to bring, what happens at a consultation and questions to ask your clinician.</p>
            <Link href="/patient-resources" className="btn btn-outline mt-4">
              Read the checklist
            </Link>
          </section>
        </div>

        {related.length ? (
          <section aria-labelledby="related-h" className="mt-12">
            <h2 id="related-h" className="text-3xl">
              Related treatments
            </h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {related.map((t) => (
                <li key={t.slug}>
                  <Link href={`/${t.slug}`} className="card-lift block h-full rounded-xl border border-line p-5 no-underline hover:border-olive">
                    <p className="text-xl font-semibold text-olive-deep">{t.name}</p>
                    {t.summary ? <p className="mt-2 line-clamp-2 text-base text-ink/80">{t.summary}</p> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : articles.length ? (
          <section aria-labelledby="guides-h" className="mt-12">
            <h2 id="guides-h" className="text-3xl">
              While you wait
            </h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {articles.slice(0, 3).map((a) => (
                <li key={a.slug}>
                  <Link href={`/f/${a.slug}`} className="card-lift block h-full rounded-xl border border-line p-5 no-underline hover:border-olive">
                    <p className="eyebrow">{a.category}</p>
                    <p className="mt-2 text-xl font-semibold text-olive-deep">{a.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <CtaBand
          title="Meet the team before your visit"
          text="Read about our dermatologists, dentists and plastic surgeons, or explore other treatments."
          primary={{ href: "/our-team", label: "Meet our clinicians" }}
          secondary={{ href: "/", label: "Back to home" }}
        />
      </div>
    </>
  );
}
