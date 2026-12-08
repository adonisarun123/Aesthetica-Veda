import Link from "next/link";
import { getBranches } from "@/lib/data";

/**
 * Mobile bottom action bar (PRD section 10): Call, WhatsApp (central reception
 * only, labelled as such) and Request. Calls go to the clinics page when more
 * than one number exists, so nobody dials the wrong branch.
 */
export async function BottomActions() {
  const branches = await getBranches();
  const wa = branches.find((b) => b.whatsapp);
  const item =
    "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[0.8rem] uppercase tracking-[0.14em] no-underline";
  return (
    <nav
      aria-label="Quick actions"
      className="safe-bottom fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white shadow-[0_-6px_18px_-12px_rgba(0,0,0,0.3)] lg:hidden"
    >
      <Link href="/clinics#call" className={`${item} text-olive-deep`}>
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
        </svg>
        Call
      </Link>
      {wa?.whatsapp ? (
        <a
          href={`https://wa.me/${wa.whatsapp.replace("+", "")}`}
          className={`${item} text-olive-deep`}
          aria-label={wa.whatsappLabel ?? "Message central reception on WhatsApp"}
        >
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z" />
          </svg>
          WhatsApp
        </a>
      ) : null}
      <Link href="/contact-us#request" className={`${item} bg-olive text-white`}>
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        Request
      </Link>
    </nav>
  );
}
