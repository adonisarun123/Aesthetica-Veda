import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sections } from "@/components/Blocks";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { getArticle, getArticles } from "@/lib/data";
import { displayDate } from "@/lib/format";
import { article as articleNode, breadcrumbs, graph, webPage } from "@/lib/schema-org";

export async function generateStaticParams() {
  const all = await getArticles();
  return all.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/f/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArticle(slug);
  if (!data) return {};
  const a = data.article;
  return {
    title: `${a.title} · Aesthetica Veda`,
    description: a.excerpt,
    alternates: { canonical: `/f/${slug}` },
    // Migrated guides stay out of search until an editor approves them (workbook: "On approval").
    robots: a.indexing === "noindex" ? { index: false, follow: true } : undefined,
    openGraph: { type: "article", title: a.title, publishedTime: a.publishedAt?.toISOString() },
  };
}

export default async function ArticlePage({ params }: PageProps<"/f/[slug]">) {
  const { slug } = await params;
  const data = await getArticle(slug);
  if (!data) notFound();
  const { article: a, author, reviewer } = data;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/blog" },
    { name: a.title, path: `/f/${slug}` },
  ];
  return (
    <>
      <JsonLd
        data={graph(webPage({ path: `/f/${slug}`, name: a.title, modified: a.modifiedAt }), articleNode(a, author), breadcrumbs(crumbs))}
      />
      <article className="wrap py-10 md:py-14">
        <Breadcrumbs items={crumbs} />
        <header className="mt-6 max-w-3xl">
          {a.category ? (
            <Link href={`/blog?category=${a.category}`} className="eyebrow no-underline hover:underline">
              {a.category}
            </Link>
          ) : null}
          <h1 className="mt-2 text-[2.4rem] leading-tight md:text-5xl">{a.title}</h1>
          <p className="mt-4 text-lg text-muted">
            {author?.slug ? (
              <>
                By{" "}
                <Link href={`/our-team/${author.slug}`} className="link">
                  {author.name}
                </Link>
                {" · "}
              </>
            ) : null}
            {a.publishedAt ? <time dateTime={a.publishedAt.toISOString()}>{displayDate(a.publishedAt)}</time> : null}
          </p>
          {reviewer?.slug ? (
            <p className="mt-1 text-base text-muted">
              Reviewed by{" "}
              <Link href={`/our-team/${reviewer.slug}`} className="link">
                {reviewer.name}
              </Link>
            </p>
          ) : null}
        </header>
        <div className="mt-10 max-w-3xl">
          <Sections sections={a.body} title={a.title} />
        </div>
        <aside className="mt-12 max-w-3xl rounded-xl bg-mint/60 p-6">
          <p>
            This guide is general information and does not replace a consultation. To discuss your situation with a
            clinician, request a consultation and our reception team will call you.
          </p>
          <Link href="/contact-us#request" className="btn btn-primary mt-4">
            Request a consultation
          </Link>
        </aside>
      </article>
    </>
  );
}
