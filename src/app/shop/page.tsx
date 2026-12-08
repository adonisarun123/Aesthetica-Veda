import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Shop · Aesthetica Veda",
  description: "Aftercare products recommended by Aesthetica Veda clinicians.",
  alternates: { canonical: "/shop" },
};

/*
 * The previous online store is not migrated (PRD section 17). Products appear
 * here only once the clinic verifies names, prices, stock and seller details.
 */
export default async function ShopPage() {
  const products = await getProducts();
  return (
    <div className="wrap py-10 md:py-14">
      <h1 className="text-5xl">Shop</h1>
      {products.length ? (
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {products.map((p) => (
            <li key={p.slug} className="rounded-xl border border-line p-6">
              <h2 className="text-2xl">{p.name}</h2>
              {p.description.map((d, i) => (
                <p key={i} className="mt-2">
                  {d}
                </p>
              ))}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 max-w-2xl space-y-4 text-xl">
          <p>Online ordering is not available at the moment.</p>
          <p>
            Aftercare products such as compression garments and scar care are available at our clinics. Ask reception or
            your clinician at your next visit, or call the clinic to check availability.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/clinics" className="btn btn-primary">
              Call a clinic
            </Link>
            <Link href="/contact-us#request" className="btn btn-outline">
              Request a consultation
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
