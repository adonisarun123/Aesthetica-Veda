import { NextResponse, type NextRequest } from "next/server";
import { isUnknownPath } from "@/lib/known-paths";
import { legacyTarget } from "@/lib/legacy-redirects";
import { staffUser } from "@/lib/staff-auth";

/*
 * 1. Legacy redirects that need the raw, still-encoded path or a query
 *    string (PRD section 27). next.config redirects cannot see either.
 * 2. Real 404 status for unknown slugs (see src/lib/known-paths.ts).
 * 3. Interim Basic auth for the staff queue and staff API.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // nextUrl.pathname is decoded; the raw path keeps %2F and %E2%80%93 intact.
  const rawPath = new URL(request.url).pathname;
  const target = legacyTarget(rawPath, new URLSearchParams(search));
  if (target) return NextResponse.redirect(new URL(target, request.url), 308);

  if (isUnknownPath(pathname)) {
    return NextResponse.rewrite(new URL("/_unknown-page", request.url), { status: 404 });
  }

  if (pathname.startsWith("/staff") || pathname.startsWith("/api/staff")) {
    if (!staffUser(request.headers.get("authorization"))) {
      return new NextResponse("Authentication required", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Aesthetica Veda staff", charset="UTF-8"', "Cache-Control": "no-store" },
      });
    }
  }
  return NextResponse.next();
}

export const config = {
  // Everything except build assets and public media.
  matcher: ["/((?!_next/|brand/|media/|icon|apple-icon|robots.txt|sitemap.xml$).*)"],
};
