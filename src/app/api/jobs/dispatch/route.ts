import { and, eq, inArray, isNull, lte, or, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { abs } from "@/lib/site";

const { outbox, requests } = schema;

/*
 * POST /api/jobs/dispatch (Authorization: Bearer JOBS_SECRET)
 * Drains the outbox: leases due jobs, then notifies reception through
 * RECEPTION_WEBHOOK_URL. The alert carries the queue and a staff link only,
 * never the patient's name or number. Run it on a schedule (see README).
 */
export async function POST(req: Request) {
  const secret = process.env.JOBS_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response(null, { status: 401 });

  const leased = await db
    .update(outbox)
    .set({ leaseUntil: sql`now() + interval '2 minutes'`, attempts: sql`${outbox.attempts} + 1` })
    .where(
      inArray(
        outbox.id,
        db
          .select({ id: outbox.id })
          .from(outbox)
          .where(
            and(
              eq(outbox.status, "pending"),
              lte(outbox.nextAttemptAt, sql`now()`),
              or(isNull(outbox.leaseUntil), lte(outbox.leaseUntil, sql`now()`)),
            ),
          )
          .limit(20),
      ),
    )
    .returning();

  const webhook = process.env.RECEPTION_WEBHOOK_URL;
  let sent = 0;
  for (const job of leased) {
    try {
      if (!webhook) throw new Error("RECEPTION_WEBHOOK_URL is not configured");
      const [r] = job.refId
        ? await db.select({ queueId: requests.queueId, receipt: requests.receipt }).from(requests).where(eq(requests.id, job.refId))
        : [];
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `New consultation request ${r?.receipt ?? ""} in the ${r?.queueId ?? "central"} queue: ${abs("/staff")}`,
        }),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
      await db.update(outbox).set({ status: "done", leaseUntil: null, lastError: null }).where(eq(outbox.id, job.id));
      sent++;
    } catch (err) {
      const parked = job.attempts >= 8;
      await db
        .update(outbox)
        .set({
          status: parked ? "parked" : "pending",
          leaseUntil: null,
          lastError: (err as Error).message.slice(0, 200),
          // Exponential backoff: 1, 2, 4 … minutes, capped at 1 hour.
          nextAttemptAt: sql`now() + make_interval(mins => least(60, power(2, ${job.attempts})::int))`,
        })
        .where(eq(outbox.id, job.id));
    }
  }
  return Response.json({ leased: leased.length, sent }, { headers: { "Cache-Control": "no-store" } });
}
