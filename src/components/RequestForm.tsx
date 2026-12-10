"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

type Options = {
  branches: { slug: string; name: string; phone: string | null }[];
  hubs: { slug: string; name: string; treatments: { slug: string; name: string }[] }[];
  professionals: { slug: string; name: string; team: string; branches: string[] }[];
};

type Errors = Partial<Record<"name" | "phone" | "email" | "clinic" | "treatment" | "clinician" | "consent", string>>;

const WINDOWS = [
  ["any", "Any time"],
  ["morning", "Morning (10:30 am – 1 pm)"],
  ["afternoon", "Afternoon (1 pm – 4 pm)"],
  ["evening", "Evening (4 pm – 7:30 pm)"],
] as const;

const newKey = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

/**
 * Consultation request form (PRD section 21). Progressive validation, errors
 * announced and linked from a summary, one idempotency key per attempt so a
 * double tap or network retry never creates two requests.
 */
export function RequestForm({
  options,
  initial,
  consentText,
}: {
  options: Options;
  initial: { clinic?: string; treatment?: string; clinician?: string };
  consentText: string;
}) {
  const ids = useId();
  const router = useRouter();
  const keyRef = useRef<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "failed" | "limited">("idle");
  const [receipt, setReceipt] = useState<string | null>(null);
  const [clinic, setClinic] = useState(
    initial.clinic && (initial.clinic === "help" || options.branches.some((b) => b.slug === initial.clinic)) ? initial.clinic : "",
  );
  const [clinician, setClinician] = useState(
    initial.clinician && options.professionals.some((p) => p.slug === initial.clinician) ? initial.clinician : "",
  );
  const validTreatment = options.hubs.some((h) => h.treatments.some((t) => t.slug === initial.treatment));

  const clinicians = options.professionals.filter(
    (p) => !clinic || clinic === "help" || p.branches.length === 0 || p.branches.includes(clinic),
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = new FormData(e.currentTarget);
    const body = {
      name: String(form.get("name") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      clinic: String(form.get("clinic") ?? ""),
      treatment: String(form.get("treatment") ?? ""),
      clinician: String(form.get("clinician") ?? ""),
      callbackWindow: String(form.get("callbackWindow") ?? "any"),
      consent: form.get("consent") === "on",
      company: String(form.get("company") ?? ""),
    };

    const local: Errors = {};
    if (body.name.trim().length < 2) local.name = "Enter your name.";
    if (body.phone.replace(/\D/g, "").length < 10) local.phone = "Enter your 10-digit mobile number.";
    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) local.email = "Enter a valid email address, or leave this blank.";
    if (!body.clinic) local.clinic = "Choose a clinic, or ask us to help you choose.";
    if (!body.consent) local.consent = "Tick the box so we can call you about this request.";
    if (Object.keys(local).length) {
      setErrors(local);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setErrors({});
    setState("sending");
    keyRef.current ??= newKey();
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": keyRef.current },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201 || res.status === 200) {
        setReceipt(data.receipt);
        setState("done");
        keyRef.current = null;
        // Every successful request ends on the thank-you page (shareable, trackable later with consent).
        const q = new URLSearchParams({ ref: data.receipt });
        if (body.clinic) q.set("clinic", body.clinic);
        if (body.treatment) q.set("treatment", body.treatment);
        router.push(`/thank-you?${q}`);
        return;
      }
      if (res.status === 422) {
        setErrors(data.errors ?? {});
        setState("idle");
        keyRef.current = null; // the body will change before the next attempt
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      if (res.status === 409) {
        keyRef.current = newKey();
        setState("idle");
        return;
      }
      if (res.status === 429) {
        setState("limited");
        return;
      }
      setState("failed");
    } catch {
      // Network failure: keep the key, so pressing Send again is a safe retry.
      setState("failed");
    }
  }

  if (state === "done") {
    const chosen = options.branches.find((b) => b.slug === clinic);
    return (
      <div role="status" className="rounded-xl border-2 border-olive bg-mint/60 p-6 md:p-8" tabIndex={-1} ref={(el) => el?.focus()}>
        <h2 className="text-3xl">Thank you, we have your request</h2>
        <p className="mt-3 text-xl">
          Your reference is <strong className="font-semibold tracking-wider">{receipt}</strong>.
        </p>
        <p className="mt-3">
          Our reception team will call you to arrange your consultation. This is a request, not a booked appointment: we
          will confirm the date and time with you on the call.
        </p>
        {chosen ? (
          <p className="mt-3">
            You chose <strong className="font-semibold">{chosen.name}</strong>.
            {chosen.phone ? (
              <>
                {" "}If you need to talk to us sooner, call{" "}
                <a href={`tel:${chosen.phone}`} className="link">
                  {chosen.phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2")}
                </a>{" "}
                and mention your reference.
              </>
            ) : null}
          </p>
        ) : (
          <p className="mt-3">If you need to talk to us sooner, call any of our clinics and mention your reference.</p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/patient-resources" className="btn btn-primary">
            Prepare for your visit
          </Link>
          <Link href="/" className="btn btn-outline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const field = (name: keyof Errors) => ({
    id: `${ids}-${name}`,
    name,
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `${ids}-${name}-err` : undefined,
  });
  const err = (name: keyof Errors) =>
    errors[name] ? (
      <p id={`${ids}-${name}-err`} className="field-error">
        {errors[name]}
      </p>
    ) : null;
  const errorList = Object.entries(errors).filter(([, v]) => v) as [keyof Errors, string][];

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-6" aria-describedby={`${ids}-intro`}>
      <p id={`${ids}-intro`} className="text-lg">
        Fields marked <span aria-hidden>*</span>
        <span className="sr-only">required</span> are required. Please do not include medical details here; a clinician
        will discuss them with you.
      </p>

      {errorList.length ? (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-lg border-2 border-[#8b1d1d] p-4">
          <p className="font-semibold">Please fix {errorList.length === 1 ? "this" : "these"} before sending:</p>
          <ul className="mt-2 list-disc pl-6">
            {errorList.map(([k, v]) => (
              <li key={k}>
                <a href={`#${ids}-${k}`} className="link">
                  {v}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor={`${ids}-name`} className="field-label">
            Your name *
          </label>
          <input {...field("name")} className="field" autoComplete="name" maxLength={80} required />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${ids}-phone`} className="field-label">
            Mobile number *
          </label>
          <input
            {...field("phone")}
            className="field"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            maxLength={20}
            required
          />
          <p className="mt-1 text-base text-muted">Indian numbers can be entered without +91.</p>
          {err("phone")}
        </div>
        <div className="md:col-span-2">
          <label htmlFor={`${ids}-email`} className="field-label">
            Email (optional)
          </label>
          <input {...field("email")} className="field md:max-w-md" type="email" autoComplete="email" maxLength={120} />
          {err("email")}
        </div>
      </div>

      <fieldset className="grid gap-6 md:grid-cols-2">
        <legend className="mb-3 text-2xl font-semibold text-olive-deep">Your visit</legend>
        <div>
          <label htmlFor={`${ids}-clinic`} className="field-label">
            Clinic *
          </label>
          <select
            {...field("clinic")}
            className="field"
            value={clinic}
            onChange={(e) => {
              setClinic(e.target.value);
              const p = options.professionals.find((x) => x.slug === clinician);
              if (p && e.target.value !== "help" && p.branches.length && !p.branches.includes(e.target.value)) setClinician("");
            }}
            required
          >
            <option value="">Choose a clinic</option>
            {options.branches.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
            <option value="help">Help me choose</option>
          </select>
          {err("clinic")}
        </div>
        <div>
          <label htmlFor={`${ids}-treatment`} className="field-label">
            What would you like help with? (optional)
          </label>
          <select {...field("treatment")} className="field" defaultValue={validTreatment ? initial.treatment : ""}>
            <option value="">Not sure yet</option>
            {options.hubs.map((h) => (
              <optgroup key={h.slug} label={h.name}>
                {h.treatments.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {err("treatment")}
        </div>
        <div>
          <label htmlFor={`${ids}-clinician`} className="field-label">
            Clinician (optional)
          </label>
          <select {...field("clinician")} className="field" value={clinician} onChange={(e) => setClinician(e.target.value)}>
            <option value="">No preference</option>
            {clinicians.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} · {p.team}
              </option>
            ))}
          </select>
          {err("clinician")}
        </div>
        <div>
          <label htmlFor={`${ids}-window`} className="field-label">
            Best time to call
          </label>
          <select id={`${ids}-window`} name="callbackWindow" className="field" defaultValue="any">
            {WINDOWS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      {/* Honeypot, hidden from people and assistive technology. */}
      <div aria-hidden className="absolute left-[-10000px] h-px w-px overflow-hidden">
        <label htmlFor={`${ids}-company`}>Company</label>
        <input id={`${ids}-company`} name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            {...field("consent")}
            type="checkbox"
            className="mt-1.5 h-6 w-6 shrink-0 accent-olive"
            required
          />
          <label htmlFor={`${ids}-consent`} className="text-lg">
            {consentText} See our{" "}
            <Link href="/privacy-policy" className="link">
              privacy notice
            </Link>
            .
          </label>
        </div>
        {err("consent")}
      </div>

      {state === "failed" ? (
        <div role="alert" className="rounded-lg border-2 border-[#8b1d1d] p-4">
          <p className="font-semibold">We could not send your request.</p>
          <p className="mt-1">
            Please try again in a moment. Your details are still filled in. If it keeps failing, call a clinic:{" "}
            {options.branches
              .filter((b) => b.phone)
              .map((b, i) => (
                <span key={b.slug}>
                  {i ? ", " : ""}
                  {b.name}{" "}
                  <a href={`tel:${b.phone}`} className="link">
                    {b.phone}
                  </a>
                </span>
              ))}
            .
          </p>
        </div>
      ) : null}
      {state === "limited" ? (
        <div role="alert" className="rounded-lg border-2 border-[#8b1d1d] p-4">
          We have already received several requests from this number. Our team will call you; if it is urgent, please
          call the clinic directly.
        </div>
      ) : null}

      <button type="submit" className="btn btn-primary w-full md:w-auto" disabled={state === "sending"} aria-disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send request"}
      </button>
      <p className="text-base text-muted">Sending a request does not book an appointment. Reception will call to confirm.</p>
    </form>
  );
}
