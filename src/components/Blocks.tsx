import type { ContentBlock, Faq, TreatmentSection } from "@/db/schema";
import { YouTube } from "./YouTube";

export function Blocks({ blocks, title }: { blocks: ContentBlock[]; title?: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return <p key={i}>{b.text}</p>;
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ul>
            );
          case "img":
            return (
              <figure key={i} className="my-6">
                {/* eslint-disable-next-line @next/next/no-img-element -- editor-supplied local media */}
                <img src={b.src} alt={b.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-lg" />
              </figure>
            );
          case "video":
            return (
              <figure key={i} className="my-6">
                <YouTube id={b.id} title={b.caption ?? title ?? "Video"} />
              </figure>
            );
          default:
            return null;
        }
      })}
    </>
  );
}

export function Sections({ sections, title }: { sections: TreatmentSection[]; title?: string }) {
  return (
    <>
      {sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={s.heading ? `${s.id}-h` : undefined} className="mt-10 first:mt-0">
          {s.heading ? (
            <h2 id={`${s.id}-h`} className="mb-4 text-3xl">
              {s.heading}
            </h2>
          ) : null}
          <div className="prose-av">
            <Blocks blocks={s.blocks} title={title} />
          </div>
        </section>
      ))}
    </>
  );
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  if (!faqs.length) return null;
  return (
    <section id="faqs" aria-labelledby="faqs-h" className="mt-12">
      <h2 id="faqs-h" className="mb-4 text-3xl">
        Frequently asked questions
      </h2>
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.id} id={f.id} className="group py-1">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-3 text-xl font-semibold text-olive-deep [&::-webkit-details-marker]:hidden">
              <span>{f.question}</span>
              <span aria-hidden className="mt-1 text-2xl leading-none transition group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="prose-av pb-4">
              {f.answer.map((a, i) => (
                <p key={i}>{a}</p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className="rounded-lg bg-mint/60 p-5">
      <p className="eyebrow">On this page</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className="link">
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
