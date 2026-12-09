import Link from "next/link";
import { getBranches, getHubs } from "@/lib/data";
import { displayPhone } from "@/lib/format";
import { CENTRAL_EMAIL } from "@/lib/site";

export async function SiteFooter() {
  const [branches, hubs] = await Promise.all([getBranches(), getHubs()]);
  return (
    <footer className="mt-20 bg-olive-deep text-white">
      <div className="wrap grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-2xl font-semibold">Aesthetica Veda</p>
          <p className="mt-3 text-white/85">Skin, hair, dental and plastic surgery clinics in Bengaluru.</p>
          <p className="mt-4">
            <a href={`mailto:${CENTRAL_EMAIL}`} className="text-white underline decoration-white/50">
              {CENTRAL_EMAIL}
            </a>
          </p>
        </div>
        <div>
          <h2 className="text-sm uppercase tracking-[0.214em] text-mint">Clinics</h2>
          <ul className="mt-3 space-y-3">
            {branches.map((b) => (
              <li key={b.slug}>
                <Link href={`/clinics/${b.slug}`} className="text-white underline decoration-white/40">
                  {b.shortName}
                </Link>
                {b.phone ? (
                  <a href={`tel:${b.phone}`} className="block text-white/85 no-underline hover:underline">
                    {displayPhone(b.phone)}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm uppercase tracking-[0.214em] text-mint">Treatments</h2>
          <ul className="mt-3 space-y-2">
            {hubs.map((h) => (
              <li key={h.slug}>
                <Link href={`/${h.slug}`} className="text-white underline decoration-white/40">
                  {h.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/search" className="text-white underline decoration-white/40">
                Search all treatments
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm uppercase tracking-[0.214em] text-mint">Information</h2>
          <ul className="mt-3 space-y-2">
            {[
              ["/our-team", "Our team"],
              ["/blog", "Patient guides"],
              ["/patient-resources", "Preparing for your visit"],
              ["/careers", "Careers"],
              ["/editorial-policy", "Editorial policy"],
              ["/privacy-policy", "Privacy notice"],
              ["/terms-and-conditions", "Terms and conditions"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-white underline decoration-white/40">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-5 text-base text-white/80">
          Information on this website is general and does not replace a consultation. Submitting a request does not book
          an appointment. In an emergency, call 112 or go to the nearest hospital.
        </p>
        <p className="wrap pb-5 text-[0.8rem] tracking-wide text-white/60">
          Website developed &amp; maintained by{" "}
          <a href="https://www.monkmantra.com" target="_blank" rel="noopener" className="text-white/80 underline decoration-white/30 hover:text-white">
            Monk Mantra
          </a>
        </p>
      </div>
      <div className="h-20 lg:hidden" aria-hidden />
    </footer>
  );
}
