import { createRequest } from "@/lib/requests";

/*
 * POST /api/requests (PRD section 21)
 *   Idempotency-Key: <uuid>   required; a retry with the same key and body
 *                             returns the original receipt (200).
 *   201 { receipt }           created
 *   200 { receipt }           replay of an earlier submission
 *   409                       key reused with a different body
 *   422 { errors }            field errors, safe to show beside each field
 *   429                       too many requests for one number
 *   503                       storage unavailable; ask the visitor to call
 * Responses never echo personal data.
 */

const KEY = /^[A-Za-z0-9-]{16,64}$/;
const headers = { "Cache-Control": "no-store" };

export async function POST(req: Request) {
  const key = req.headers.get("idempotency-key");
  if (!key || !KEY.test(key)) {
    return Response.json({ error: "missing_idempotency_key" }, { status: 400, headers });
  }
  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) {
    return Response.json({ error: "unsupported_media_type" }, { status: 415, headers });
  }
  const text = await req.text();
  if (text.length > 4_000) return Response.json({ error: "payload_too_large" }, { status: 413, headers });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400, headers });
  }

  const result = await createRequest(body, key);
  switch (result.kind) {
    case "created":
      return Response.json({ receipt: result.receipt }, { status: 201, headers });
    case "replayed":
      return Response.json({ receipt: result.receipt }, { status: 200, headers });
    case "invalid":
      return Response.json({ error: "invalid", errors: result.errors }, { status: 422, headers });
    case "conflict":
      return Response.json({ error: "idempotency_conflict" }, { status: 409, headers });
    case "rate_limited":
      return Response.json({ error: "rate_limited" }, { status: 429, headers: { ...headers, "Retry-After": "600" } });
    default:
      return Response.json({ error: "unavailable" }, { status: 503, headers: { ...headers, "Retry-After": "60" } });
  }
}
