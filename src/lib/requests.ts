import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gte, sql } from "drizzle-orm";
import { parsePhoneNumberFromString } from "libphonenumber-js/max";
import { z } from "zod";
import { db, schema, txDb } from "@/db";
import { CONSENT_NOTICE_VERSION, CONSENT_TEXT } from "./site";

const { requests, requestEvents, consents, outbox, branches, treatments, professionals } = schema;

export const CENTRAL_QUEUE = "central";
export const CALLBACK_WINDOWS = ["morning", "afternoon", "evening", "any"] as const;
export const CALLBACK_LABELS: Record<(typeof CALLBACK_WINDOWS)[number], string> = {
  morning: "Morning (10:30 am – 1 pm)",
  afternoon: "Afternoon (1 pm – 4 pm)",
  evening: "Evening (4 pm – 7:30 pm)",
  any: "Any time",
};
/** Requests are kept for a limited period (PRD section 21). Confirm with the clinic. */
export const RETENTION_DAYS = 180;

/* ------------------------------------------------------------------ */
/* Validation                                                           */
/* ------------------------------------------------------------------ */

const slug = z.string().trim().regex(/^[a-z0-9-]{1,80}$/);

export const requestInput = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your name.")
      .max(80, "Use 80 characters or fewer.")
      .regex(/^[^<>{}\d@]+$/, "Use letters only."),
    phone: z.string().trim().min(6, "Enter your mobile number.").max(20, "Check your mobile number."),
    email: z
      .union([z.literal(""), z.email("Enter a valid email address, or leave this blank.").max(120)])
      .optional()
      .transform((v) => (v ? v.toLowerCase() : null)),
    clinic: z.union([slug, z.literal("help")], { error: "Choose a clinic, or ask us to help you choose." }),
    treatment: z.union([slug, z.literal("")]).optional().transform((v) => v || null),
    clinician: z.union([slug, z.literal("")]).optional().transform((v) => v || null),
    callbackWindow: z.enum(CALLBACK_WINDOWS).optional().default("any"),
    consent: z.literal(true, { error: "Tick the box so we can call you about this request." }),
    source: z
      .string()
      .regex(/^[a-z0-9:_-]{1,40}$/)
      .optional()
      .catch(undefined),
    // Honeypot: real people never see or fill this field.
    company: z.string().max(0).optional().catch("bot"),
  })
  .strict();

export type RequestInput = z.input<typeof requestInput>;

export type FieldErrors = Partial<Record<keyof RequestInput, string>>;

export function normalisePhone(raw: string): string | null {
  const parsed = parsePhoneNumberFromString(raw, "IN");
  if (!parsed?.isValid()) return null;
  const type = parsed.getType();
  // Callbacks go to a phone that can receive calls; reject landline-only typos for India.
  if (parsed.country === "IN" && type && type !== "MOBILE" && type !== "FIXED_LINE_OR_MOBILE") return null;
  return parsed.number;
}

/* ------------------------------------------------------------------ */
/* Intake                                                               */
/* ------------------------------------------------------------------ */

export type IntakeResult =
  | { kind: "created"; receipt: string }
  | { kind: "replayed"; receipt: string }
  | { kind: "conflict" }
  | { kind: "invalid"; errors: FieldErrors }
  | { kind: "rate_limited" }
  | { kind: "unavailable" };

function receiptCode() {
  // Crockford base32 without I, L, O, U: easy to read over the phone.
  const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const bytes = randomBytes(8);
  let out = "";
  for (const b of bytes) out += alphabet[b % 32];
  return `AV-${out.slice(0, 4)}-${out.slice(4)}`;
}

export async function createRequest(rawBody: unknown, submissionKey: string): Promise<IntakeResult> {
  const parsed = requestInput.safeParse(rawBody);
  if (!parsed.success) {
    const errors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof RequestInput | undefined;
      if (key && !errors[key]) errors[key] = issue.message;
    }
    return { kind: "invalid", errors };
  }
  const input = parsed.data;
  if (input.company) {
    // Silently accept bots without storing anything.
    return { kind: "created", receipt: receiptCode() };
  }
  const phone = normalisePhone(input.phone);
  if (!phone) return { kind: "invalid", errors: { phone: "Enter a valid mobile number, for example 98765 43210." } };

  const payloadHash = createHash("sha256")
    .update(
      JSON.stringify([
        input.name,
        phone,
        input.email,
        input.clinic,
        input.treatment,
        input.clinician,
        input.callbackWindow,
      ]),
    )
    .digest("hex");

  try {
    // Replay: the same key returns the original receipt; a different payload is a conflict.
    const [existing] = await db
      .select({ receipt: requests.receipt, payloadHash: requests.payloadHash })
      .from(requests)
      .where(eq(requests.submissionKey, submissionKey));
    if (existing) {
      return existing.payloadHash === payloadHash ? { kind: "replayed", receipt: existing.receipt } : { kind: "conflict" };
    }

    // Abuse control: at most 3 requests for one number in 10 minutes.
    const [{ recent }] = await db
      .select({ recent: sql<number>`count(*)::int` })
      .from(requests)
      .where(and(eq(requests.phone, phone), gte(requests.createdAt, sql`now() - interval '10 minutes'`)));
    if (recent >= 3) return { kind: "rate_limited" };

    // Resolve controlled choices against published records only.
    const errors: FieldErrors = {};
    let branchId: string | null = null;
    let queueId = CENTRAL_QUEUE;
    if (input.clinic !== "help") {
      const [b] = await db
        .select({ id: branches.id, queueId: branches.queueId })
        .from(branches)
        .where(and(eq(branches.slug, input.clinic), eq(branches.status, "published")));
      if (!b) errors.clinic = "That clinic is not available. Choose another or ask us to help you choose.";
      else {
        branchId = b.id;
        queueId = b.queueId;
      }
    }
    let treatmentId: string | null = null;
    if (input.treatment) {
      const [t] = await db
        .select({ id: treatments.id })
        .from(treatments)
        .where(and(eq(treatments.slug, input.treatment), eq(treatments.status, "published")));
      if (!t) errors.treatment = "Choose a service from the list.";
      else treatmentId = t.id;
    }
    let professionalId: string | null = null;
    if (input.clinician) {
      const [p] = await db
        .select({ id: professionals.id })
        .from(professionals)
        .where(and(eq(professionals.slug, input.clinician), eq(professionals.status, "published")));
      if (!p) errors.clinician = "Choose a clinician from the list, or leave this as no preference.";
      else professionalId = p.id;
    }
    if (Object.keys(errors).length) return { kind: "invalid", errors };

    const receipt = receiptCode();
    const deleteAfter = new Date(Date.now() + RETENTION_DAYS * 86_400_000).toISOString().slice(0, 10);

    await txDb().transaction(async (tx) => {
      const [row] = await tx
        .insert(requests)
        .values({
          receipt,
          submissionKey,
          payloadHash,
          name: input.name,
          phone,
          email: input.email,
          branchId,
          helpMeChoose: input.clinic === "help",
          treatmentId,
          professionalId,
          callbackWindow: input.callbackWindow,
          queueId,
          source: input.source ?? "contact-us:request",
          deleteAfter,
        })
        .returning({ id: requests.id });
      await tx.insert(requestEvents).values({ requestId: row.id, fromStatus: null, toStatus: "new", actor: "website" });
      await tx.insert(consents).values({
        requestId: row.id,
        purpose: "callback_about_request",
        noticeVersion: CONSENT_NOTICE_VERSION,
        text: CONSENT_TEXT,
        source: "contact-us:request",
      });
      await tx.insert(outbox).values({ jobKey: `reception_alert:${row.id}`, kind: "reception_alert", refId: row.id });
    });
    return { kind: "created", receipt };
  } catch (err) {
    // A concurrent duplicate submission raced us to the unique key: replay it.
    if (isUniqueViolation(err)) {
      const [again] = await db
        .select({ receipt: requests.receipt, payloadHash: requests.payloadHash })
        .from(requests)
        .where(eq(requests.submissionKey, submissionKey));
      if (again) return again.payloadHash === payloadHash ? { kind: "replayed", receipt: again.receipt } : { kind: "conflict" };
    }
    console.error("request intake failed", (err as Error).message);
    return { kind: "unavailable" };
  }
}

function isUniqueViolation(err: unknown) {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

/* ------------------------------------------------------------------ */
/* Staff workflow                                                       */
/* ------------------------------------------------------------------ */

export const STATUSES = ["new", "assigned", "contact_attempted", "reached", "confirmed", "closed"] as const;
export type RequestStatus = (typeof STATUSES)[number];
export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: "New",
  assigned: "Assigned",
  contact_attempted: "Contact attempted",
  reached: "Reached",
  confirmed: "Confirmed",
  closed: "Closed",
};

/** Allowed moves (PRD section 21). Any open request may be closed with a reason. */
const NEXT: Record<RequestStatus, RequestStatus[]> = {
  new: ["assigned", "closed"],
  assigned: ["contact_attempted", "reached", "closed"],
  contact_attempted: ["contact_attempted", "reached", "closed"],
  reached: ["confirmed", "closed"],
  confirmed: ["closed"],
  closed: [],
};
export const allowedNext = (s: RequestStatus) => NEXT[s];

export type TransitionResult =
  | { ok: true; version: number }
  | { ok: false; status: 404 | 409 | 422; message: string };

export async function transitionRequest(opts: {
  id: string;
  to: RequestStatus;
  expectedVersion: number;
  actor: string;
  reason?: string | null;
  assignTo?: string | null;
}): Promise<TransitionResult> {
  return txDb().transaction(async (tx) => {
    const [current] = await tx
      .select({ status: requests.status, version: requests.version })
      .from(requests)
      .where(eq(requests.id, opts.id))
      .for("update");
    if (!current) return { ok: false, status: 404, message: "Request not found." };
    if (current.version !== opts.expectedVersion) {
      return { ok: false, status: 409, message: "Someone else updated this request. Reload to see the latest." };
    }
    if (!NEXT[current.status].includes(opts.to)) {
      return { ok: false, status: 422, message: `Cannot move from ${STATUS_LABELS[current.status]} to ${STATUS_LABELS[opts.to]}.` };
    }
    if (opts.to === "closed" && !opts.reason?.trim()) {
      return { ok: false, status: 422, message: "Give a reason when closing a request." };
    }
    const version = current.version + 1;
    await tx
      .update(requests)
      .set({
        status: opts.to,
        version,
        updatedAt: new Date(),
        ...(opts.to === "assigned" ? { assignedTo: opts.assignTo ?? opts.actor } : {}),
      })
      .where(eq(requests.id, opts.id));
    await tx.insert(requestEvents).values({
      requestId: opts.id,
      fromStatus: current.status,
      toStatus: opts.to,
      actor: opts.actor,
      reason: opts.reason?.trim() || null,
    });
    return { ok: true, version };
  });
}
