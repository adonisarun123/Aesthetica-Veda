import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ClinicFacts } from "@/components/ClinicFacts";
import { JsonLd } from "@/components/JsonLd";
import { RequestForm } from "@/components/RequestForm";
import { getBranches, getRequestOptions } from "@/lib/data";
import { breadcrumbs, graph, webPage } from "@/lib/schema-org";
import { CENTRAL_EMAIL, CONSENT_TEXT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us & Request a Consultation · Aesthetica Veda",
  description:
    "Request a consultation at Aesthetica Veda in Whitefield, HRBR Layout or Koramangala. Our reception team will call you back.",
  alternates: { canonical: "/contact-us" },
};

export default async function ContactPage({ searchParams }: PageProps<"/contact-us">) {
  const [options, branches] = await Promise.all([getRequestOptions(), getBranches()]);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact-us" },
  ];
  return (
    <>
      <JsonLd data={graph(webPage({ path: "/contact-us", name: "Contact us", type: "ContactPage" }), breadcrumbs(crumbs))} />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-5xl">Contact us</h1>
          <p className="mt-4 max-w-2xl text-xl">
            Send a request and our reception team will call you to arrange a consultation, or call the clinic you would
            like to visit.
          </p>
        </div>
      </div>

      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_22rem]">
        <section id="request" aria-labelledby="request-h" className="scroll-mt-28">
          <h2 id="request-h" className="text-4xl">
            Request a consultation
          </h2>
          <div className="mt-6">
            <Suspense fallback={<FormFallback options={options} />}>
              <FormWithParams searchParams={searchParams} options={options} />
            </Suspense>
          </div>
        </section>

        <aside aria-labelledby="call-h" className="space-y-8">
          <h2 id="call-h" className="text-3xl">
            Call a clinic
          </h2>
          {branches.map((b) => (
            <div key={b.slug} className="border-t border-line pt-5">
              <h3 className="text-2xl">
                <Link href={`/clinics/${b.slug}`} className="text-olive-deep no-underline hover:underline">
                  {b.shortName}
                </Link>
              </h3>
              <div className="mt-3 [&_dl]:grid-cols-1">
                <ClinicFacts b={b} />
              </div>
            </div>
          ))}
          <div className="border-t border-line pt-5">
            <h3 className="text-2xl">Email</h3>
            <p className="mt-2">
              <a href={`mailto:${CENTRAL_EMAIL}`} className="link">
                {CENTRAL_EMAIL}
              </a>
            </p>
            <p className="mt-2 text-base text-muted">
              For job applications, see{" "}
              <Link href="/careers" className="link">
                careers
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

type Options = Awaited<ReturnType<typeof getRequestOptions>>;

async function FormWithParams({ searchParams, options }: { searchParams: PageProps<"/contact-us">["searchParams"]; options: Options }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  return (
    <RequestForm
      options={options}
      consentText={CONSENT_TEXT}
      initial={{ clinic: one(sp.clinic), treatment: one(sp.treatment), clinician: one(sp.clinician) }}
    />
  );
}

/** Same form without preselection while the URL is read; fully usable. */
function FormFallback({ options }: { options: Options }) {
  return <RequestForm options={options} consentText={CONSENT_TEXT} initial={{}} />;
}
