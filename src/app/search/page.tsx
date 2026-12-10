import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getArticles, getHubs, getProfessionals, getTreatmentsIndex } from "@/lib/data";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Search · Aesthetica Veda",
  robots: { index: false, follow: true },
};

/*
 * Internal search (PRD section 16). Matches names, legacy menu labels and
 * synonyms such as "nose job", "hair fall" or "aligners". No query is logged
 * or sent to third parties.
 */

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Edit distance with an early exit once it exceeds `max`. */
function within(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** Typos allowed for a search term: none for short words, one from 4 letters, two from 8. */
const tolerance = (term: string) => (term.length >= 8 ? 2 : term.length >= 4 ? 1 : 0);

function score(q: string, fields: { text: string; weight: number }[]) {
  const terms = q.split(" ").filter((t) => t.length > 1);
  if (!terms.length) return 0;
  let total = 0;
  for (const f of fields) {
    const t = norm(f.text);
    if (!t) continue;
    if (t === q) total += f.weight * 4;
    else if (t.includes(q)) total += f.weight * 2;
    const words = t.split(" ");
    for (const term of terms) {
      if (words.some((w) => w.startsWith(term))) total += f.weight;
      else {
        const max = f.weight >= 3 ? tolerance(term) : 0; // fuzzy only on names and synonyms
        // "rhinoplsty", "aligners" for "alligners", "teeth" for "teth"
        if (max && words.some((w) => within(term, w, max) || (w.length > term.length && within(term, w.slice(0, term.length), max))))
          total += f.weight * 0.6;
      }
    }
  }
  return total;
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">Search</h1>
      <Suspense fallback={<SearchForm q="" />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function SearchForm({ q }: { q: string }) {
  return (
    <form action="/search" role="search" className="mt-6 flex max-w-2xl gap-3">
      <label htmlFor="q" className="sr-only">
        Search treatments, clinicians and guides
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={q}
        placeholder="For example: hair fall, nose job, aligners"
        className="field"
        maxLength={80}
        autoComplete="off"
      />
      <button className="btn btn-primary shrink-0">Search</button>
    </form>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const sp = await searchParams;
  const raw = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const q = norm(raw);
  const [hubs, treatments, team, articles] = await Promise.all([
    getHubs(),
    getTreatmentsIndex(),
    getProfessionals(),
    getArticles(),
  ]);
  const hubName = new Map(hubs.map((h) => [h.id, h.name]));

  if (!q) {
    return (
      <>
        <SearchForm q="" />
        <section className="mt-10" aria-labelledby="browse-h">
          <h2 id="browse-h" className="text-3xl">
            Browse treatments
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {hubs.map((h) => (
              <li key={h.slug}>
                <Link href={`/${h.slug}`} className="rounded-full border border-olive px-4 py-1.5 text-olive-deep no-underline hover:bg-mint">
                  {h.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  }

  const results = [
    ...treatments.map((t) => ({
      href: `/${t.slug}`,
      title: t.name,
      kind: `${hubName.get(t.hubId)} treatment`,
      text: t.summary,
      s: score(q, [
        { text: t.name, weight: 5 },
        { text: t.legacyName ?? "", weight: 3 },
        ...t.synonyms.map((x) => ({ text: x, weight: 4 })),
        { text: t.summary ?? "", weight: 1 },
      ]),
    })),
    ...team.map((p) => ({
      href: `/our-team/${p.slug}`,
      title: p.name,
      kind: p.team,
      text: p.role,
      s: score(q, [
        { text: p.name, weight: 5 },
        { text: p.team, weight: 2 },
        { text: p.role ?? "", weight: 1 },
      ]),
    })),
    ...articles.map((a) => ({
      href: `/f/${a.slug}`,
      title: a.title,
      kind: "Guide",
      text: a.excerpt,
      s: score(q, [
        { text: a.title, weight: 3 },
        { text: a.category ?? "", weight: 1 },
      ]),
    })),
  ]
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 20);

  return (
    <>
      <SearchForm q={raw} />
      <p role="status" className="mt-6 text-lg">
        {results.length ? `${results.length} result${results.length === 1 ? "" : "s"} for “${raw}”` : `No results for “${raw}”.`}
      </p>
      {results.length ? (
        <ul className="mt-6 max-w-3xl divide-y divide-line border-y border-line">
          {results.map((r) => (
            <li key={r.href} className="py-4">
              <p className="eyebrow">{r.kind}</p>
              <Link href={r.href} className="mt-1 block text-2xl font-semibold text-olive-deep no-underline hover:underline">
                {r.title}
              </Link>
              {r.text ? <p className="mt-1 line-clamp-2 text-ink/85">{r.text}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 max-w-2xl">
          <ul className="mb-6 flex flex-wrap gap-3">
            {hubs.map((h) => (
              <li key={h.slug}>
                <Link href={`/${h.slug}`} className="rounded-full border border-olive px-4 py-1.5 text-olive-deep no-underline hover:bg-mint">
                  {h.name}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            Try a different word, browse treatments by area, or{" "}
            <Link href="/contact-us#request" className="link">
              send a request
            </Link>{" "}
            and choose “Not sure yet”. Our team will help.
          </p>
        </div>
      )}
      <CtaBand
        title="Can't find what you need?"
        text="Tell us what you are looking for and reception will point you to the right treatment and clinician."
      />
    </>
  );
}
