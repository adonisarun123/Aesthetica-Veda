import type { BranchWithHours } from "@/lib/data";
import { displayPhone, summariseHours } from "@/lib/format";

/**
 * Address, phone and hours for one clinic. Unverified facts are labelled, and
 * there is deliberately no "Open now" badge until hours are verified
 * (PRD section 06).
 */
export function ClinicFacts({ b }: { b: BranchWithHours }) {
  const rows = summariseHours(b.hours);
  return (
    <dl className="grid gap-5 sm:grid-cols-3">
      <div>
        <dt className="eyebrow">Address</dt>
        <dd className="mt-1">
          <address className="not-italic">
            {b.floor ? `${b.floor}, ` : null}
            {b.streetAddress}, Bengaluru, {b.region} {b.postalCode}
          </address>
          {b.landmark ? <p className="mt-1 text-base text-muted">{b.landmark}</p> : null}
          {b.mapUrl ? (
            <a href={b.mapUrl} className="link mt-2 inline-block" rel="noopener">
              Open in Google Maps
            </a>
          ) : null}
          {!b.addressVerified && !b.floor ? (
            <p className="mt-2 text-base text-muted">Please call reception for directions to the clinic entrance.</p>
          ) : null}
        </dd>
      </div>
      <div>
        <dt className="eyebrow">Phone</dt>
        <dd className="mt-1">
          {b.phone ? (
            <a href={`tel:${b.phone}`} className="link text-xl">
              {displayPhone(b.phone)}
            </a>
          ) : (
            <span>Call central reception</span>
          )}
          {b.whatsapp ? (
            <p className="mt-2">
              <a href={`https://wa.me/${b.whatsapp.replace("+", "")}`} className="link">
                {b.whatsappLabel ?? "WhatsApp"}
              </a>
            </p>
          ) : null}
        </dd>
      </div>
      <div>
        <dt className="eyebrow">Hours</dt>
        <dd className="mt-1">
          {rows.length ? (
            <ul>
              {rows.map((r) => (
                <li key={r.days}>
                  <span className="block">{r.days}</span>
                  {r.time}
                </li>
              ))}
            </ul>
          ) : (
            <p>Please call to check hours.</p>
          )}
          {!b.hoursVerified ? (
            <p className="mt-2 text-base text-muted">Hours can change on public holidays. Please call before you visit.</p>
          ) : null}
        </dd>
      </div>
    </dl>
  );
}
