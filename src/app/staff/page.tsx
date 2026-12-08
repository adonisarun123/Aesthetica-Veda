import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { Suspense } from "react";
import { desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { displayPhone } from "@/lib/format";
import {
  CALLBACK_LABELS,
  STATUSES,
  STATUS_LABELS,
  allowedNext,
  transitionRequest,
  type RequestStatus,
} from "@/lib/requests";
import { staffUser } from "@/lib/staff-auth";
import { IST } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request queue · Aesthetica Veda staff",
  robots: { index: false, follow: false },
};

const { requests, branches, treatments, professionals, requestEvents } = schema;

async function updateStatus(formData: FormData) {
  "use server";
  const actor = staffUser((await headers()).get("authorization"));
  if (!actor) throw new Error("Not signed in");
  const to = String(formData.get("to")) as RequestStatus;
  if (!STATUSES.includes(to)) return;
  await transitionRequest({
    id: String(formData.get("id")),
    to,
    expectedVersion: Number(formData.get("version")),
    actor,
    reason: String(formData.get("reason") ?? "") || null,
  });
  revalidatePath("/staff");
}

export default function StaffPage({ searchParams }: PageProps<"/staff">) {
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl">Consultation requests</h1>
      <p className="mt-2 max-w-3xl text-base text-muted">
        Personal data. Use only to arrange the patient&apos;s visit. Do not copy details into other tools. Every status
        change is recorded with your name.
      </p>
      <Suspense fallback={<p className="mt-8">Loading queue…</p>}>
        <Queue searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Queue({ searchParams }: { searchParams: PageProps<"/staff">["searchParams"] }) {
  const actor = staffUser((await headers()).get("authorization"));
  if (!actor) return <p className="mt-8">Sign in required.</p>;
  const sp = await searchParams;
  const view = typeof sp.status === "string" && (STATUSES as readonly string[]).includes(sp.status) ? (sp.status as RequestStatus) : null;
  const openStatuses = STATUSES.filter((s) => s !== "closed");

  const rows = await db
    .select({
      r: requests,
      branch: branches.shortName,
      treatment: treatments.name,
      clinician: professionals.name,
    })
    .from(requests)
    .leftJoin(branches, eq(branches.id, requests.branchId))
    .leftJoin(treatments, eq(treatments.id, requests.treatmentId))
    .leftJoin(professionals, eq(professionals.id, requests.professionalId))
    .where(inArray(requests.status, view ? [view] : openStatuses))
    .orderBy(desc(requests.createdAt))
    .limit(200);

  const events = rows.length
    ? await db
        .select()
        .from(requestEvents)
        .where(
          inArray(
            requestEvents.requestId,
            rows.map((x) => x.r.id),
          ),
        )
        .orderBy(desc(requestEvents.createdAt))
    : [];

  const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: IST });

  return (
    <>
      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2 text-base">
        <Link href="/staff" aria-current={!view ? "page" : undefined} className="rounded-full border border-olive px-3 py-1 no-underline aria-[current=page]:bg-olive aria-[current=page]:text-white">
          All open
        </Link>
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={`/staff?status=${s}`}
            aria-current={view === s ? "page" : undefined}
            className="rounded-full border border-olive px-3 py-1 no-underline aria-[current=page]:bg-olive aria-[current=page]:text-white"
          >
            {STATUS_LABELS[s]}
          </Link>
        ))}
      </nav>
      <p className="mt-4 text-base">
        Signed in as <strong>{actor}</strong> · {rows.length} request{rows.length === 1 ? "" : "s"}
      </p>
      {rows.length === 0 ? <p className="mt-6">No requests here.</p> : null}
      <ul className="mt-6 space-y-4">
        {rows.map(({ r, branch, treatment, clinician }) => {
          const history = events.filter((e) => e.requestId === r.id);
          return (
            <li key={r.id} className="rounded-xl border border-line p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xl font-semibold text-olive-deep">
                  {r.name} · <a href={`tel:${r.phone}`} className="link">{displayPhone(r.phone)}</a>
                </p>
                <p className="text-base">
                  <span className="rounded bg-mint px-2 py-0.5">{STATUS_LABELS[r.status]}</span> · {r.receipt}
                </p>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-base sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="inline text-muted">Queue: </dt>
                  <dd className="inline">{branch ?? "Central (help me choose)"}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Service: </dt>
                  <dd className="inline">{treatment ?? "Not sure yet"}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Clinician: </dt>
                  <dd className="inline">{clinician ?? "No preference"}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Call: </dt>
                  <dd className="inline">{CALLBACK_LABELS[(r.callbackWindow ?? "any") as keyof typeof CALLBACK_LABELS]}</dd>
                </div>
                <div>
                  <dt className="inline text-muted">Received: </dt>
                  <dd className="inline">{fmt.format(r.createdAt)}</dd>
                </div>
                {r.email ? (
                  <div>
                    <dt className="inline text-muted">Email: </dt>
                    <dd className="inline">{r.email}</dd>
                  </div>
                ) : null}
                {r.assignedTo ? (
                  <div>
                    <dt className="inline text-muted">Assigned to: </dt>
                    <dd className="inline">{r.assignedTo}</dd>
                  </div>
                ) : null}
              </dl>
              {allowedNext(r.status).length ? (
                <form action={updateStatus} className="mt-4 flex flex-wrap items-end gap-3">
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="version" value={r.version} />
                  <label className="text-base">
                    <span className="block text-muted">Move to</span>
                    <select name="to" className="field !min-h-10 !py-1 !text-base">
                      {allowedNext(r.status).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-base">
                    <span className="block text-muted">Note (required to close)</span>
                    <input name="reason" maxLength={300} className="field !min-h-10 !py-1 !text-base" />
                  </label>
                  <button className="btn btn-primary !min-h-10 !px-4 !text-sm">Update</button>
                </form>
              ) : null}
              {history.length ? (
                <details className="mt-3 text-base">
                  <summary className="cursor-pointer text-muted">History ({history.length})</summary>
                  <ul className="mt-2 space-y-1">
                    {history.map((e) => (
                      <li key={e.id}>
                        {fmt.format(e.createdAt)} · {e.actor}: {e.fromStatus ? STATUS_LABELS[e.fromStatus] : "Received"} →{" "}
                        {STATUS_LABELS[e.toStatus]}
                        {e.reason ? ` (${e.reason})` : ""}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </li>
          );
        })}
      </ul>
    </>
  );
}
