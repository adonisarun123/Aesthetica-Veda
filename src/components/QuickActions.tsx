"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type QuickBranch = {
  slug: string;
  shortName: string;
  address: string;
  phone: string | null;
  phoneDisplay: string | null;
  directions: string;
};

type Props = {
  branches: QuickBranch[];
  whatsapp: { href: string; label: string } | null;
};

const PhoneIcon = () => (
  <svg aria-hidden className="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
);
const ChatIcon = () => (
  <svg aria-hidden className="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z" />
  </svg>
);
const CalIcon = () => (
  <svg aria-hidden className="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);
const PinIcon = () => (
  <svg aria-hidden className="shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

/**
 * Mobile action bar and the "choose a clinic" sheet (PRD sections 02 and 10).
 * Call never dials a number directly: the visitor picks the clinic first, so
 * nobody rings the wrong branch. The bar hides while a form field has focus,
 * so it never covers the on-screen keyboard or the field being typed in.
 */
export function QuickActions({ branches, whatsapp }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement && t.matches("input:not([type=checkbox]):not([type=radio]), textarea, select");
    const onIn = (e: FocusEvent) => setTyping(isField(e.target));
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  // Any element with data-open-contact (header, clinic cards) opens the sheet.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest("[data-open-contact]");
      if (!el) return;
      e.preventDefault();
      dialog.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const item =
    "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[0.8rem] uppercase tracking-[0.14em] no-underline";

  return (
    <>
      <nav
        aria-label="Quick actions"
        className={`safe-bottom fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white shadow-[0_-6px_18px_-12px_rgba(0,0,0,0.3)] transition-transform duration-200 lg:hidden ${
          typing ? "translate-y-full" : ""
        }`}
      >
        <button type="button" onClick={() => dialog.current?.showModal()} className={`${item} text-olive-deep`}>
          <PhoneIcon />
          Call
        </button>
        {whatsapp ? (
          <a href={whatsapp.href} className={`${item} text-olive-deep`} aria-label={whatsapp.label}>
            <ChatIcon />
            WhatsApp
          </a>
        ) : null}
        <Link href="/contact-us#request" className={`${item} bg-olive text-white`}>
          <CalIcon />
          Request
        </Link>
      </nav>

      <dialog
        ref={dialog}
        aria-labelledby="contact-sheet-h"
        className="sheet"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="p-5 md:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Talk to us</p>
              <h2 id="contact-sheet-h" className="mt-1 text-3xl">
                Which clinic would you like to call?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-olive-deep hover:bg-mint"
              aria-label="Close"
            >
              <svg aria-hidden className="shrink-0" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <ul className="mt-5 space-y-3">
            {branches.map((b) => (
              <li key={b.slug} className="rounded-xl border border-line p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <Link href={`/clinics/${b.slug}`} onClick={() => dialog.current?.close()} className="text-2xl font-semibold text-olive-deep no-underline hover:underline">
                    {b.shortName}
                  </Link>
                  {b.phoneDisplay ? <span className="text-base text-muted">{b.phoneDisplay}</span> : null}
                </div>
                <p className="mt-1 line-clamp-2 text-base text-muted">{b.address}</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {b.phone ? (
                    <a href={`tel:${b.phone}`} className="btn btn-primary !px-3">
                      <PhoneIcon />
                      Call
                    </a>
                  ) : null}
                  <a href={b.directions} className="btn btn-outline !px-3" target="_blank" rel="noopener">
                    <PinIcon />
                    Directions
                  </a>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {whatsapp ? (
              <a href={whatsapp.href} className="btn btn-outline">
                <ChatIcon />
                WhatsApp reception
              </a>
            ) : null}
            <Link href="/contact-us#request" className="btn btn-outline" onClick={() => dialog.current?.close()}>
              <CalIcon />
              Request a call back
            </Link>
          </div>
          <p className="mt-4 text-base text-muted">
            Lines are usually open 10:30 am to 7:30 pm. Please call before you visit on public holidays.
          </p>
        </div>
      </dialog>
    </>
  );
}
