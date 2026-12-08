"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

type Nav = { slug: string; name: string; treatments: { slug: string; name: string }[] }[];

/**
 * Desktop: a Treatments disclosure panel plus primary links.
 * Mobile: a full-height menu with hub sections. Both close on route change and
 * Escape, and return focus to the trigger (PRD section 10, accessibility).
 */
export function NavMenus({ nav, links }: { nav: Nav; links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<"treatments" | "mobile" | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  const panelId = useId();
  const mobileId = useId();
  const treatmentsBtn = useRef<HTMLButtonElement>(null);
  const mobileBtn = useRef<HTMLButtonElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);

  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(null);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      (open === "mobile" ? mobileBtn : treatmentsBtn).current?.focus();
      setOpen(null);
    };
    const onClick = (e: MouseEvent) => {
      if (open === "treatments" && wrapper.current && !wrapper.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    if (open === "mobile") document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const navLink = "whitespace-nowrap px-2 py-2 text-[0.9rem] uppercase tracking-[0.214em] text-olive-deep no-underline hover:underline";

  return (
    <div ref={wrapper} className="ml-auto flex items-center gap-2">
      {/* Desktop */}
      <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
        <button
          ref={treatmentsBtn}
          type="button"
          className={`${navLink} flex items-center gap-1`}
          aria-expanded={open === "treatments"}
          aria-controls={panelId}
          onClick={() => setOpen(open === "treatments" ? null : "treatments")}
        >
          Treatments
          <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" className={open === "treatments" ? "rotate-180" : ""}>
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={navLink}
            aria-current={pathname === l.href || pathname.startsWith(`${l.href}/`) ? "page" : undefined}
          >
            {l.label}
          </Link>
        ))}
        <Link href="/contact-us#request" className="btn btn-primary ml-3 whitespace-nowrap !min-h-11 !px-5 !text-[0.85rem]">
          Request a consultation
        </Link>
      </nav>
      <div
        id={panelId}
        hidden={open !== "treatments"}
        className="absolute inset-x-0 top-full border-b border-line bg-white shadow-[0_12px_24px_-16px_rgba(0,0,0,0.25)]"
      >
        <div className="wrap grid grid-cols-4 gap-8 py-8">
          {nav.map((hub) => (
            <div key={hub.slug}>
              <Link href={`/${hub.slug}`} className="eyebrow no-underline hover:underline">
                {hub.name}
              </Link>
              <ul className="mt-3 space-y-1.5 text-[1.0625rem]">
                {hub.treatments.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/${t.slug}`} className="text-ink no-underline hover:text-olive-deep hover:underline">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile */}
      <Link href="/search" className="p-2 text-olive-deep xl:hidden" aria-label="Search treatments">
        <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      </Link>
      <button
        ref={mobileBtn}
        type="button"
        className="flex h-11 items-center gap-2 rounded-full border-2 border-olive px-4 text-[0.85rem] uppercase tracking-[0.2em] text-olive-deep xl:hidden"
        aria-expanded={open === "mobile"}
        aria-controls={mobileId}
        onClick={() => setOpen(open === "mobile" ? null : "mobile")}
      >
        {open === "mobile" ? "Close" : "Menu"}
      </button>
      <div
        id={mobileId}
        hidden={open !== "mobile"}
        className="fixed inset-x-0 bottom-0 top-16 z-40 md:top-20 overflow-y-auto bg-white xl:hidden"
      >
        <nav aria-label="Mobile" className="wrap py-6">
          <ul className="divide-y divide-line border-b border-line">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block py-3 text-lg uppercase tracking-[0.18em] text-olive-deep no-underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/search" className="block py-3 text-lg uppercase tracking-[0.18em] text-olive-deep no-underline">
                Search
              </Link>
            </li>
          </ul>
          <p className="eyebrow mt-6">Treatments</p>
          {nav.map((hub) => (
            <details key={hub.slug} className="border-b border-line">
              <summary className="cursor-pointer py-3 text-lg font-semibold text-olive-deep">{hub.name}</summary>
              <ul className="pb-3 pl-3">
                <li>
                  <Link href={`/${hub.slug}`} className="block py-1.5 text-olive-deep underline">
                    All {hub.name.toLowerCase()} treatments
                  </Link>
                </li>
                {hub.treatments.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/${t.slug}`} className="block py-1.5 text-ink no-underline">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <Link href="/contact-us#request" className="btn btn-primary mt-6 w-full">
            Request a consultation
          </Link>
        </nav>
      </div>
    </div>
  );
}
