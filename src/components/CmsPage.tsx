import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sections } from "./Blocks";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { getPage } from "@/lib/data";
import { displayDate } from "@/lib/format";
import { breadcrumbs, graph, webPage } from "@/lib/schema-org";

/** Generic page backed by the `pages` table (about, policies, careers). */
export async function cmsMetadata(path: string): Promise<Metadata> {
  const page = await getPage(path);
  if (!page) return {};
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription,
    alternates: { canonical: path },
  };
}

export async function CmsPage({ path, children }: { path: string; children?: React.ReactNode }) {
  const page = await getPage(path);
  if (!page) notFound();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: page.title, path },
  ];
  return (
    <>
      <JsonLd data={graph(webPage({ path, name: page.title, description: page.seoDescription }), breadcrumbs(crumbs))} />
      <div className="bg-mint/60">
        <div className="wrap py-10 md:py-14">
          <Breadcrumbs items={crumbs} />
          <h1 className="mt-4 text-5xl">{page.title}</h1>
        </div>
      </div>
      <div className="wrap py-12">
        <div className="max-w-3xl">
          <Sections sections={page.sections} />
          {children}
          <p className="mt-12 text-base text-muted">Last updated {displayDate(page.updatedAt)}.</p>
        </div>
      </div>
    </>
  );
}

export function RequestLink() {
  return (
    <Link href="/contact-us#request" className="btn btn-primary mt-10">
      Request a consultation
    </Link>
  );
}
