"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export type TeamCard = {
  slug: string;
  name: string;
  team: string;
  qualifications: string | null;
  role: string | null;
  portrait: { src: string; alt: string } | null;
  branches: { slug: string; name: string }[];
};

/**
 * Team directory with specialty and clinic filters, a live result count and a
 * reset (PRD section 12). Every card is in the server HTML, so the page works
 * and is crawlable before this hydrates.
 */
export function TeamDirectory({ team, clinics }: { team: TeamCard[]; clinics: { slug: string; name: string }[] }) {
  const specialties = [...new Set(team.map((p) => p.team))];
  const [specialty, setSpecialty] = useState("all");
  const [clinic, setClinic] = useState("all");
  const shown = team.filter(
    (p) => (specialty === "all" || p.team === specialty) && (clinic === "all" || p.branches.some((b) => b.slug === clinic)),
  );
  const filtered = specialty !== "all" || clinic !== "all";
  const chip = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-base transition ${
      active ? "border-olive bg-olive text-white" : "border-olive/60 bg-white text-olive-deep hover:bg-mint"
    }`;

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 md:flex-row md:items-center md:justify-between md:p-5">
        <fieldset className="min-w-0">
          <legend className="sr-only">Specialty</legend>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
            <button type="button" aria-pressed={specialty === "all"} onClick={() => setSpecialty("all")} className={chip(specialty === "all")}>
              All specialties
            </button>
            {specialties.map((s) => (
              <button key={s} type="button" aria-pressed={specialty === s} onClick={() => setSpecialty(s)} className={chip(specialty === s)}>
                {s}
              </button>
            ))}
          </div>
        </fieldset>
        {clinics.length ? (
          <label className="flex items-center gap-2 text-base">
            <span className="whitespace-nowrap text-muted">Clinic</span>
            <select value={clinic} onChange={(e) => setClinic(e.target.value)} className="field !min-h-11 !py-1.5">
              <option value="all">All clinics</option>
              {clinics.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <p role="status" aria-live="polite" className="text-lg text-muted">
          {shown.length} clinician{shown.length === 1 ? "" : "s"}
          {specialty !== "all" ? ` in ${specialty.toLowerCase()}` : ""}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={() => {
              setSpecialty("all");
              setClinic("all");
            }}
            className="text-base text-olive-deep underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>

      {shown.length ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link href={`/our-team/${p.slug}`} className="group block no-underline">
                <div className="overflow-hidden rounded-2xl bg-mint">
                  {p.portrait ? (
                    <Image
                      src={p.portrait.src}
                      alt={p.portrait.alt}
                      width={400}
                      height={500}
                      sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 45vw"
                      className="aspect-[4/5] w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="aspect-[4/5] w-full" aria-hidden />
                  )}
                </div>
                <p className="mt-3 text-xs uppercase tracking-[0.2em] text-olive">{p.team}</p>
                <p className="mt-1 text-xl font-semibold text-olive-deep group-hover:underline">{p.name}</p>
                {p.qualifications ? <p className="text-base text-muted">{p.qualifications}</p> : null}
                {p.role ? <p className="mt-1 text-base">{p.role}</p> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6">
          No clinicians match these filters.{" "}
          <Link href="/contact-us#request" className="link">
            Send a request
          </Link>{" "}
          and reception will find the right person for you.
        </p>
      )}
    </div>
  );
}
