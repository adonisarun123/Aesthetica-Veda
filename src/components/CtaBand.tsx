import Link from "next/link";

type Action = { href: string; label: string } | "call";

/**
 * Closing call to action used across pages. "call" opens the clinic chooser
 * (QuickActions listens for data-open-contact), so nobody dials the wrong branch.
 */
export function CtaBand({
  title,
  text,
  primary = { href: "/contact-us#request", label: "Request a consultation" },
  secondary = "call",
  className = "mt-14",
}: {
  title: string;
  text: string;
  primary?: { href: string; label: string };
  secondary?: Action | null;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={`@container relative overflow-hidden rounded-3xl bg-olive-deep px-6 py-10 text-white md:px-10 ${className}`}
    >
      <div aria-hidden className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-sage/30" />
      <div className="relative flex flex-col items-start gap-6 @4xl:flex-row @4xl:items-center @4xl:justify-between">
        <div className="min-w-0 max-w-2xl">
          <h2 className="text-3xl text-white md:text-4xl">{title}</h2>
          <p className="mt-2 text-lg text-white/85">{text}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link href={primary.href} className="btn border-2 border-white bg-white text-olive-deep hover:bg-mint">
            {primary.label}
          </Link>
          {secondary === "call" ? (
            <button type="button" data-open-contact className="btn border-2 border-white/60 text-white hover:bg-white/10">
              Call a clinic
            </button>
          ) : secondary ? (
            <Link href={secondary.href} className="btn border-2 border-white/60 text-white hover:bg-white/10">
              {secondary.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Small inline prompt placed mid-page, between content sections. */
export function InlineCta({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <div className="my-10 flex flex-col items-start gap-3 rounded-2xl border border-olive/30 bg-mint/50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-lg text-olive-deep">{text}</p>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Link href={href} className="btn btn-primary !min-h-11 !px-5 !text-[0.85rem]">
          {label}
        </Link>
        <button type="button" data-open-contact className="btn btn-outline !min-h-11 !px-5 !text-[0.85rem]">
          Call
        </button>
      </div>
    </div>
  );
}
