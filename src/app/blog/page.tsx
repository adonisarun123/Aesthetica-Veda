import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ARTICLE_CATEGORIES, getArticles } from "@/lib/data";
import { displayDate } from "@/lib/format";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Patient Guides · Skin, Hair & Dental Advice · Aesthetica Veda",
  description: "Guides on acne, hair loss, dental health and skincare from Aesthetica Veda clinics in Bengaluru.",
  alternates: { canonical: "/blog" },
};

const PER_PAGE = 12;
const LABELS: Record<string, string> = { acne: "Acne", dental: "Dental", hair: "Hair", skincare: "Skincare" };

export default function BlogPage({ searchParams }: PageProps<"/blog">) {
  return (
    <>
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Guides", path: "/blog" },
            ]}
          />
          <h1 className="mt-4 text-5xl">Patient guides</h1>
          <p className="mt-4 max-w-2xl text-xl">
            General information to help you prepare questions for your consultation. Guides do not replace advice from a
            clinician.
          </p>
        </div>
      </div>
      <Suspense fallback={<div className="wrap py-12 text-muted">Loading guides…</div>}>
        <GuideList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function GuideList({ searchParams }: { searchParams: PageProps<"/blog">["searchParams"] }) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" && (ARTICLE_CATEGORIES as readonly string[]).includes(sp.category) ? sp.category : null;
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : 1) || 1);
  const all = await getArticles();
  const filtered = category ? all.filter((a) => a.category === category) : all;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (c: string | null, p = 1) => {
    const q = new URLSearchParams();
    if (c) q.set("category", c);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `/blog?${s}` : "/blog";
  };

  return (
    <div className="wrap py-12">
      <nav aria-label="Guide categories" className="flex flex-wrap gap-2">
        {[null, ...ARTICLE_CATEGORIES].map((c) => (
          <Link
            key={c ?? "all"}
            href={href(c)}
            aria-current={c === category ? "page" : undefined}
            className="rounded-full border border-olive px-4 py-1.5 text-base text-olive-deep no-underline hover:bg-mint aria-[current=page]:bg-olive aria-[current=page]:text-white"
          >
            {c ? LABELS[c] : "All"}
          </Link>
        ))}
      </nav>

      {items.length ? (
        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <li key={a.slug} className="flex flex-col rounded-xl border border-line p-6">
              {a.category ? <p className="eyebrow">{LABELS[a.category] ?? a.category}</p> : null}
              <h2 className="mt-2 text-2xl">
                <Link href={`/f/${a.slug}`} className="text-olive-deep no-underline hover:underline">
                  {a.title}
                </Link>
              </h2>
              {a.excerpt ? <p className="mt-3 line-clamp-4 text-ink/85">{a.excerpt}</p> : null}
              <p className="mt-auto pt-4 text-base text-muted">{displayDate(a.publishedAt)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8">There are no guides in this category yet.</p>
      )}

      {pages > 1 ? (
        <nav aria-label="Pagination" className="mt-10 flex gap-3">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={href(category, p)}
              aria-current={p === page ? "page" : undefined}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-olive text-olive-deep no-underline aria-[current=page]:bg-olive aria-[current=page]:text-white"
            >
              {p}
            </Link>
          ))}
        </nav>
      ) : null}

      <CtaBand
        title="Have a question a guide does not answer?"
        text="Every skin, hair and smile is different. A short consultation gives you advice that fits you."
      />
    </div>
  );
}
