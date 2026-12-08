import { getRequestOptions } from "@/lib/data";

/** GET /api/options: controlled choices for the request form. Public, cacheable. */
export async function GET() {
  const options = await getRequestOptions();
  return Response.json(options, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
