import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge-level guard for the admin area. The real authorization still happens in
 * the admin layout / API routes (session + role check against the database).
 * This only short-circuits requests that carry no session cookie at all, so an
 * unauthenticated visitor gets an instant redirect instead of a rendered page.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const hasSession = request.cookies
      .getAll()
      .some((cookie) => cookie.name.includes("session_token") && cookie.value.length > 0);

    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/sign-in";
      url.search = `?redirectTo=${encodeURIComponent(pathname + search)}`;
      return NextResponse.redirect(url, 307);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
