import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { getBranches } from "@/lib/data";
import { directionsUrl, displayPhone } from "@/lib/format";
import { breadcrumbs, graph, webPage } from "@/lib/schema-org";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Preparing for Your Visit · Aesthetica Veda",
  description:
    "What to bring, what happens at your consultation, questions to ask and how to change an appointment at Aesthetica Veda clinics in Bengaluru.",
  alternates: { canonical: "/patient-resources" },
};

/*
 * Visit preparation (PRD sections 01 and 02), linked from the request
 * confirmation. Practical guidance only; no clinical advice.
 */

const BRING = [
  "Your request reference, if you sent one online",
  "A list of medicines and supplements you take, and any allergies",
  "Previous prescriptions, reports, scans or dental X-rays related to your concern",
  "Photos that show how the concern has changed, if you have them",
  "A photo ID",
];

const QUESTIONS = [
  "Which treatment options suit me, and why?",
  "How many sessions or visits are usually needed?",
  "What does recovery involve, and when can I return to work?",
  "What are the risks and side effects for someone like me?",
  "What will it cost in total, including follow-up visits?",
  "What should I avoid before and after treatment?",
];

const STEPS = [
  ["Arrive a little early", "Reception will check your details and the reason for your visit."],
  ["Talk with your clinician", "They ask about your concern and history, examine where needed and explain your options."],
  ["Plan together", "You get time to ask questions. You do not need to decide on treatment on the day."],
];

export default async function PatientResourcesPage() {
  const branches = await getBranches();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Preparing for your visit", path: "/patient-resources" },
  ];
  return (
    <>
      <JsonLd data={graph(webPage({ path: "/patient-resources", name: "Preparing for your visit" }), breadcrumbs(crumbs))} />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-5xl">Preparing for your visit</h1>
          <p className="mt-4 max-w-2xl text-xl">
            A little preparation helps you get the most from your consultation. Here is what to bring, what to expect and
            how to reach us if your plans change.
          </p>
        </div>
      </div>

      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-14">
          <section aria-labelledby="bring-h">
            <h2 id="bring-h" className="text-3xl">
              What to bring
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {BRING.map((b) => (
                <li key={b} className="flex gap-3 rounded-xl border border-line p-4">
                  <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="mt-0.5 shrink-0 text-olive">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="expect-h">
            <h2 id="expect-h" className="text-3xl">
              What happens at your consultation
            </h2>
            <ol className="mt-6 space-y-6">
              {STEPS.map(([h, p], i) => (
                <li key={h} className="flex gap-4">
                  <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-olive font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-2xl">{h}</h3>
                    <p className="mt-1">{p}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="ask-h">
            <h2 id="ask-h" className="text-3xl">
              Questions you may want to ask
            </h2>
            <ul className="prose-av mt-4">
              {QUESTIONS.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="change-h">
            <h2 id="change-h" className="text-3xl">
              Changing or cancelling
            </h2>
            <p className="mt-3 max-w-2xl">
              Call the clinic you are booked at and mention your name or reference. If you sent a request and have not
              heard from us, call any clinic and reception will find it.
            </p>
          </section>

          <CtaBand
            className=""
            title="Ready to book?"
            text="Send a request and reception will call you to agree a date, time and clinic."
          />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start" aria-label="Clinics">
          <p className="eyebrow">Getting here</p>
          {branches.map((b) => (
            <div key={b.slug} className="rounded-xl border border-line p-5">
              <Link href={`/clinics/${b.slug}`} className="text-xl font-semibold text-olive-deep no-underline hover:underline">
                {b.shortName}
              </Link>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-base">
                {b.phone ? (
                  <a href={`tel:${b.phone}`} className="link">
                    {displayPhone(b.phone)}
                  </a>
                ) : null}
                <a href={directionsUrl(b)} className="link" target="_blank" rel="noopener">
                  Directions
                </a>
              </div>
            </div>
          ))}
          <Link href="/contact-us#request" className="btn btn-primary w-full">
            Request a consultation
          </Link>
        </aside>
      </div>
    </>
  );
}
