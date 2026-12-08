import { z } from "zod";
import { STATUSES, transitionRequest } from "@/lib/requests";
import { staffUser } from "@/lib/staff-auth";

const body = z.object({
  status: z.enum(STATUSES),
  version: z.number().int().positive(),
  reason: z.string().trim().max(300).optional(),
  assignTo: z.string().trim().max(80).optional(),
});

/** PATCH /api/staff/requests/:id with optimistic concurrency on `version`. */
export async function PATCH(req: Request, ctx: RouteContext<"/api/staff/requests/[id]">) {
  const actor = staffUser(req.headers.get("authorization"));
  if (!actor) return new Response(null, { status: 401 });
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "not_found" }, { status: 404 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 422 });
  const r = await transitionRequest({
    id,
    to: parsed.data.status,
    expectedVersion: parsed.data.version,
    actor,
    reason: parsed.data.reason,
    assignTo: parsed.data.assignTo,
  });
  return r.ok
    ? Response.json({ version: r.version }, { headers: { "Cache-Control": "no-store" } })
    : Response.json({ error: r.message }, { status: r.status });
}
