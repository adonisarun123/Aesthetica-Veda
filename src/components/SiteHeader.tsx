import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getNavigation } from "@/lib/data";
import { NavMenus } from "./NavMenus";

export const PRIMARY_LINKS = [
  { href: "/our-team", label: "Our Team" },
  { href: "/clinics", label: "Clinics" },
  { href: "/blog", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact-us", label: "Contact" },
];

export async function SiteHeader() {
  const nav = await getNavigation();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <div className="wrap flex h-16 items-center gap-4 md:h-20">
        <Link href="/" className="flex shrink-0 items-center gap-3 no-underline" aria-label="Aesthetica Veda home">
          <Image src="/brand/logo.png" alt="" width={48} height={48} priority className="h-10 w-10 md:h-12 md:w-12" />
          <span className="text-xl font-semibold tracking-wide text-olive-deep md:text-2xl">Aesthetica Veda</span>
        </Link>
        <Suspense fallback={<NavFallback />}>
          <NavMenus nav={nav} links={PRIMARY_LINKS} />
        </Suspense>
      </div>
    </header>
  );
}

/** Static navigation shown until the interactive menus hydrate. */
function NavFallback() {
  return (
    <nav aria-label="Main" className="ml-auto flex items-center gap-1">
      {PRIMARY_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="hidden px-2 py-2 text-[0.9rem] uppercase tracking-[0.214em] text-olive-deep no-underline xl:inline"
        >
          {l.label}
        </Link>
      ))}
      <Link href="/contact-us#request" className="btn btn-primary ml-3 !min-h-11 !px-5 !text-[0.85rem]">
        Request
      </Link>
    </nav>
  );
}
