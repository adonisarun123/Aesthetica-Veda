import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Product unavailable · Aesthetica Veda",
  robots: { index: false, follow: true },
};

/** Legacy product URLs: kept alive with a clear message until the catalogue is verified. */
const LEGACY = new Set(["compression-garments---ud-41", "cicatrix-scar-reducing-cream-30ml", "l3tx-cap"]);

export function generateStaticParams() {
  return [...LEGACY].map((slug) => ({ slug }));
}

export default async function LegacyProduct({ params }: PageProps<"/shop/ols/products/[slug]">) {
  const { slug } = await params;
  if (!LEGACY.has(slug)) notFound();
  return (
    <div className="wrap py-14">
      <h1 className="text-5xl">This product is not available online</h1>
      <p className="mt-4 max-w-2xl text-xl">
        Our online store has closed. Please ask at any of our clinics about aftercare products.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/shop" className="btn btn-primary">
          About the shop
        </Link>
        <Link href="/clinics" className="btn btn-outline">
          Find a clinic
        </Link>
      </div>
    </div>
  );
}
