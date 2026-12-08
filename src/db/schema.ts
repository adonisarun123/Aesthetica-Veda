/**
 * Aesthetica Veda data model (PRD section 20).
 *
 * Public pages read approved facts from one source. A consultation request keeps
 * a private copy of the choices made at submission, even if a roster changes later.
 * All timestamps are stored in UTC; display uses Asia/Kolkata.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

/** Publication lifecycle shared by public records (PRD section 18). */
export const publishStatus = pgEnum("publish_status", [
  "draft",
  "in_review",
  "approved",
  "published",
  "held", // disputed or unverified: never rendered
  "archived",
]);

export const indexing = pgEnum("indexing", ["index", "noindex"]);

/* ------------------------------------------------------------------ */
/* Hubs and treatments                                                 */
/* ------------------------------------------------------------------ */

export const hubs = pgTable("hubs", {
  id: id(),
  slug: text("slug").notNull().unique(), // skin | hair | plastic-surgery | dental
  name: text("name").notNull(),
  intro: text("intro"),
  schemaSpecialty: text("schema_specialty"), // Dermatology | Dentistry | PlasticSurgery | null
  sortOrder: smallint("sort_order").notNull().default(0),
});

export type TreatmentSection = {
  id: string; // anchor id
  heading: string;
  blocks: ContentBlock[];
};
export type ContentBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "img"; src: string; alt: string }
  | { type: "video"; id: string; caption: string | null };
export type Faq = { id: string; question: string; answer: string[] };

export const treatments = pgTable(
  "treatments",
  {
    id: id(),
    slug: text("slug").notNull().unique(), // root-level path segment, e.g. rhinoplasty
    hubId: uuid("hub_id")
      .notNull()
      .references(() => hubs.id),
    name: text("name").notNull(), // approved display name
    legacyName: text("legacy_name"), // menu label on the previous site
    summary: text("summary"), // opening answer
    sections: jsonb("sections").$type<TreatmentSection[]>().notNull().default([]),
    faqs: jsonb("faqs").$type<Faq[]>().notNull().default([]),
    heroImage: jsonb("hero_image").$type<{ src: string; alt: string } | null>(),
    videoIds: text("video_ids").array().notNull().default(sql`'{}'::text[]`),
    synonyms: text("synonyms").array().notNull().default(sql`'{}'::text[]`),
    schemaType: text("schema_type").notNull().default("MedicalProcedure"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    reviewerId: uuid("reviewer_id").references(() => professionals.id),
    lastReviewed: date("last_reviewed"),
    status: publishStatus("status").notNull().default("draft"),
    indexing: indexing("indexing").notNull().default("index"),
    featured: boolean("featured").notNull().default(false),
    sortOrder: smallint("sort_order").notNull().default(0),
    sourceUrl: text("source_url"),
    sourceHash: text("source_hash"),
    capturedAt: timestamp("captured_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("treatments_hub_idx").on(t.hubId)],
);

/* ------------------------------------------------------------------ */
/* Branches                                                            */
/* ------------------------------------------------------------------ */

export const branches = pgTable("branches", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  aliases: text("aliases").array().notNull().default(sql`'{}'::text[]`),
  streetAddress: text("street_address").notNull(),
  floor: text("floor"),
  landmark: text("landmark"),
  locality: text("locality").notNull(),
  city: text("city").notNull().default("Bengaluru"),
  region: text("region").notNull().default("Karnataka"),
  postalCode: text("postal_code").notNull(),
  country: text("country").notNull().default("IN"),
  phone: text("phone"), // E.164, only once verified with reception
  phoneVerified: boolean("phone_verified").notNull().default(false),
  whatsapp: text("whatsapp"), // E.164; null when not verified
  whatsappLabel: text("whatsapp_label"),
  latitude: text("latitude"),
  longitude: text("longitude"),
  mapUrl: text("map_url"),
  addressVerified: boolean("address_verified").notNull().default(false),
  hoursVerified: boolean("hours_verified").notNull().default(false),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  tourVideoId: text("tour_video_id"),
  story: text("story"),
  visitNotes: jsonb("visit_notes").$type<string[]>().notNull().default([]),
  queueId: text("queue_id").notNull(),
  status: publishStatus("status").notNull().default("draft"),
  verificationNote: text("verification_note"),
  sortOrder: smallint("sort_order").notNull().default(0),
  effectiveFrom: date("effective_from"),
  effectiveTo: date("effective_to"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Weekly opening intervals. day: 0 = Sunday … 6 = Saturday. */
export const branchHours = pgTable(
  "branch_hours",
  {
    id: id(),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "cascade" }),
    day: smallint("day").notNull(),
    opens: time("opens").notNull(),
    closes: time("closes").notNull(),
  },
  (t) => [
    index("branch_hours_branch_idx").on(t.branchId),
    check("branch_hours_day", sql`${t.day} between 0 and 6`),
    check("branch_hours_order", sql`${t.opens} < ${t.closes}`),
  ],
);

/** Dated closures or special hours. Exceptions override weekly hours. */
export const branchExceptions = pgTable(
  "branch_exceptions",
  {
    id: id(),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "cascade" }),
    onDate: date("on_date").notNull(),
    closed: boolean("closed").notNull().default(true),
    opens: time("opens"),
    closes: time("closes"),
    note: text("note"),
  },
  (t) => [uniqueIndex("branch_exceptions_unique").on(t.branchId, t.onDate)],
);

/* ------------------------------------------------------------------ */
/* Professionals                                                       */
/* ------------------------------------------------------------------ */

export const professionals = pgTable("professionals", {
  id: id(),
  slug: text("slug").unique(), // null while held (e.g. spelling unresolved)
  name: text("name").notNull(),
  honorific: text("honorific"),
  team: text("team").notNull(), // Dermatology, Dentistry, …
  role: text("role"),
  jobTitle: text("job_title"), // approved title only
  qualifications: text("qualifications"),
  bio: jsonb("bio").$type<string[]>().notNull().default([]),
  interests: text("interests").array().notNull().default(sql`'{}'::text[]`),
  languages: text("languages").array().notNull().default(sql`'{}'::text[]`),
  portrait: jsonb("portrait").$type<{ src: string; alt: string } | null>(),
  isPhysician: boolean("is_physician").notNull().default(true),
  status: publishStatus("status").notNull().default("draft"),
  reviewNote: text("review_note"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  sortOrder: smallint("sort_order").notNull().default(0),
  sourceUrl: text("source_url"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Which professional consults at which branch (confirmed only). */
export const professionalBranches = pgTable(
  "professional_branches",
  {
    id: id(),
    professionalId: uuid("professional_id")
      .notNull()
      .references(() => professionals.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "cascade" }),
    consultingNote: text("consulting_note"), // e.g. "Contact reception for timings"
    status: publishStatus("status").notNull().default("draft"),
  },
  (t) => [uniqueIndex("professional_branch_unique").on(t.professionalId, t.branchId)],
);

/**
 * The exact treatment × branch (× optional clinician) combination, with a visit type
 * and validity window. Two independent lists cannot establish this: rows are added
 * only after operations confirm them.
 */
export const visitType = pgEnum("visit_type", ["consultation", "procedure", "referral"]);
export const offerings = pgTable(
  "offerings",
  {
    id: id(),
    treatmentId: uuid("treatment_id")
      .notNull()
      .references(() => treatments.id, { onDelete: "cascade" }),
    branchId: uuid("branch_id")
      .notNull()
      .references(() => branches.id, { onDelete: "cascade" }),
    professionalId: uuid("professional_id").references(() => professionals.id, {
      onDelete: "cascade",
    }),
    visitType: visitType("visit_type").notNull().default("consultation"),
    status: publishStatus("status").notNull().default("draft"),
    validFrom: date("valid_from"),
    validTo: date("valid_to"),
  },
  (t) => [
    index("offerings_treatment_idx").on(t.treatmentId),
    index("offerings_branch_idx").on(t.branchId),
    uniqueIndex("offerings_active_unique")
      .on(t.treatmentId, t.branchId, t.professionalId, t.visitType)
      .where(sql`${t.status} = 'published'`),
  ],
);

/* ------------------------------------------------------------------ */
/* Articles, generic pages, products                                   */
/* ------------------------------------------------------------------ */

export const articles = pgTable("articles", {
  id: id(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  body: jsonb("body").$type<TreatmentSection[]>().notNull().default([]),
  category: text("category"), // acne | dental | hair | skincare
  heroImage: jsonb("hero_image").$type<{ src: string; alt: string } | null>(),
  authorId: uuid("author_id").references(() => professionals.id),
  reviewerId: uuid("reviewer_id").references(() => professionals.id),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  modifiedAt: timestamp("modified_at", { withTimezone: true }),
  status: publishStatus("status").notNull().default("draft"),
  indexing: indexing("indexing").notNull().default("noindex"),
  sourceUrl: text("source_url"),
  sourceHash: text("source_hash"),
  capturedAt: timestamp("captured_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const pages = pgTable("pages", {
  id: id(),
  path: text("path").notNull().unique(),
  title: text("title").notNull(),
  sections: jsonb("sections").$type<TreatmentSection[]>().notNull().default([]),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  status: publishStatus("status").notNull().default("draft"),
  indexing: indexing("indexing").notNull().default("index"),
  sourceUrl: text("source_url"),
  sourceHash: text("source_hash"),
  capturedAt: timestamp("captured_at", { withTimezone: true }),
  updatedAt: updatedAt(),
});

export const products = pgTable("products", {
  id: id(),
  slug: text("slug").notNull().unique(), // legacy /shop/ols/products/[slug]
  name: text("name").notNull(),
  description: jsonb("description").$type<string[]>().notNull().default([]),
  image: jsonb("image").$type<{ src: string; alt: string } | null>(),
  status: publishStatus("status").notNull().default("held"),
  sourceUrl: text("source_url"),
  updatedAt: updatedAt(),
});

/* ------------------------------------------------------------------ */
/* Consultation requests (private)                                     */
/* ------------------------------------------------------------------ */

export const requestStatus = pgEnum("request_status", [
  "new",
  "assigned",
  "contact_attempted",
  "reached",
  "confirmed",
  "closed",
]);

export const requests = pgTable(
  "requests",
  {
    id: id(),
    receipt: text("receipt").notNull().unique(), // opaque, shown to the patient
    submissionKey: text("submission_key").notNull().unique(), // idempotency key
    payloadHash: text("payload_hash").notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(), // E.164
    email: text("email"),
    branchId: uuid("branch_id").references(() => branches.id),
    helpMeChoose: boolean("help_me_choose").notNull().default(false),
    treatmentId: uuid("treatment_id").references(() => treatments.id),
    professionalId: uuid("professional_id").references(() => professionals.id),
    callbackWindow: text("callback_window"),
    queueId: text("queue_id").notNull(),
    source: text("source"), // template/placement code, never a raw URL
    status: requestStatus("status").notNull().default("new"),
    assignedTo: text("assigned_to"),
    version: integer("version").notNull().default(1),
    deleteAfter: date("delete_after"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("requests_queue_status_idx").on(t.queueId, t.status, t.createdAt),
    index("requests_created_idx").on(t.createdAt),
  ],
);

export const requestEvents = pgTable(
  "request_events",
  {
    id: id(),
    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "cascade" }),
    fromStatus: requestStatus("from_status"),
    toStatus: requestStatus("to_status").notNull(),
    actor: text("actor").notNull(),
    reason: text("reason"),
    createdAt: createdAt(),
  },
  (t) => [index("request_events_request_idx").on(t.requestId)],
);

export const consents = pgTable("consents", {
  id: id(),
  requestId: uuid("request_id")
    .notNull()
    .references(() => requests.id, { onDelete: "cascade" }),
  purpose: text("purpose").notNull(),
  noticeVersion: text("notice_version").notNull(),
  text: text("text").notNull(),
  source: text("source").notNull(),
  givenAt: timestamp("given_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Outbox, redirects, audit                                            */
/* ------------------------------------------------------------------ */

export const outbox = pgTable(
  "outbox",
  {
    id: id(),
    jobKey: text("job_key").notNull().unique(),
    kind: text("kind").notNull(), // e.g. reception_alert
    refId: uuid("ref_id"), // never a patient payload
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
    leaseUntil: timestamp("lease_until", { withTimezone: true }),
    status: text("status").notNull().default("pending"), // pending | done | parked
    lastError: text("last_error"),
    createdAt: createdAt(),
  },
  (t) => [index("outbox_due_idx").on(t.status, t.nextAttemptAt)],
);

export const redirects = pgTable(
  "redirects",
  {
    id: id(),
    source: text("source").notNull().unique(),
    target: text("target").notNull(),
    statusCode: smallint("status_code").notNull().default(308),
    reason: text("reason"),
    createdAt: createdAt(),
  },
  (t) => [check("redirects_no_self_loop", sql`${t.source} <> ${t.target}`)],
);

export const auditLog = pgTable("audit_log", {
  id: id(),
  actor: text("actor").notNull(),
  operation: text("operation").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  reason: text("reason"),
  createdAt: createdAt(),
});
