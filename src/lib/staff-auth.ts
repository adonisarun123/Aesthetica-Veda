import { timingSafeEqual } from "node:crypto";

/**
 * Interim staff access: HTTP Basic auth against STAFF_USER / STAFF_PASSWORD.
 * Replace with named accounts, MFA and per-queue roles before launch
 * (PRD section 21). Returns the username or null.
 */
export function staffUser(authorization: string | null): string | null {
  const user = process.env.STAFF_USER;
  const pass = process.env.STAFF_PASSWORD;
  if (!user || !pass || !authorization?.startsWith("Basic ")) return null;
  let decoded = "";
  try {
    decoded = atob(authorization.slice(6));
  } catch {
    return null;
  }
  const i = decoded.indexOf(":");
  if (i < 0) return null;
  const [u, p] = [decoded.slice(0, i), decoded.slice(i + 1)];
  const eq = (a: string, b: string) => {
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && timingSafeEqual(x, y);
  };
  return eq(u, user) && eq(p, pass) ? u : null;
}
