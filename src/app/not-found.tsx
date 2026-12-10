import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-16">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-2 text-5xl">We could not find that page</h1>
      <p className="mt-4 max-w-2xl text-xl">It may have moved when we updated our website.</p>
      <form action="/search" role="search" className="mt-6 flex max-w-xl gap-3">
        <label htmlFor="nf-q" className="sr-only">
          Search the website
        </label>
        <input id="nf-q" name="q" type="search" className="field" placeholder="Search treatments" />
        <button className="btn btn-primary shrink-0">Search</button>
      </form>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/contact-us#request" className="btn btn-primary">
          Request a consultation
        </Link>
        <button type="button" data-open-contact className="btn btn-outline">
          Call a clinic
        </button>
      </div>
      <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
        <li>
          <Link href="/" className="link">
            Home
          </Link>
        </li>
        <li>
          <Link href="/clinics" className="link">
            Clinics
          </Link>
        </li>
        <li>
          <Link href="/contact-us#request" className="link">
            Request a consultation
          </Link>
        </li>
      </ul>
    </div>
  );
}
