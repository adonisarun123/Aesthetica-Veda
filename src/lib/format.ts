import { IST } from "./site";

/** +916366789520 → +91 63667 89520 */
export function displayPhone(e164: string) {
  const m = /^\+91(\d{5})(\d{5})$/.exec(e164);
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "10:30:00" → "10:30 am" */
export function displayTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Collapse identical daily intervals: "Monday to Sunday" when every day matches. */
export function summariseHours(hours: { day: number; opens: string; closes: string }[]) {
  if (!hours.length) return [];
  const key = (d: number) =>
    hours
      .filter((h) => h.day === d)
      .map((h) => `${displayTime(h.opens)} – ${displayTime(h.closes)}`)
      .join(", ") || "Closed";
  const order = [1, 2, 3, 4, 5, 6, 0];
  const rows: { days: string; time: string }[] = [];
  let start = order[0];
  let prev = order[0];
  for (let i = 1; i <= order.length; i++) {
    const d = order[i];
    if (d !== undefined && key(d) === key(start)) {
      prev = d;
      continue;
    }
    rows.push({ days: start === prev ? DAY_NAMES[start] : `${DAY_NAMES[start]} to ${DAY_NAMES[prev]}`, time: key(start) });
    if (d !== undefined) {
      start = d;
      prev = d;
    }
  }
  return rows;
}

export function displayDate(d: Date | string | null) {
  if (!d) return null;
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: IST }).format(
    typeof d === "string" ? new Date(d) : d,
  );
}

export function isoDate(d: Date | string | null) {
  if (!d) return undefined;
  return (typeof d === "string" ? new Date(d) : d).toISOString();
}
