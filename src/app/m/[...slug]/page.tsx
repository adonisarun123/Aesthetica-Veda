import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Accounts have moved · Aesthetica Veda",
  robots: { index: false, follow: false },
};

export function generateStaticParams() {
  return ["account", "create-account", "orders", "login", "reset", "create"].map((s) => ({ slug: [s] }));
}

/** Legacy store account pages (/m/*). The website no longer has patient accounts. */
export default function LegacyAccount() {
  return (
    <div className="wrap py-14">
      <h1 className="text-5xl">Online accounts are no longer available</h1>
      <p className="mt-4 max-w-2xl text-xl">
        The previous online store and its customer accounts have closed. You do not need an account to request a
        consultation. For questions about an earlier order, please call any of our clinics.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/contact-us#request" className="btn btn-primary">
          Request a consultation
        </Link>
        <Link href="/clinics" className="btn btn-outline">
          Call a clinic
        </Link>
      </div>
    </div>
  );
}
