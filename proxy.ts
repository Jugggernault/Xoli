import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const pathname = request.nextUrl.pathname;

  const isLocalhost =
    host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const isAdminHost = !isLocalhost && host.startsWith("admin.");
  const isAdminPath = pathname.startsWith("/admin");
  const isApiPath = pathname.startsWith("/api/");

  // Non-admin host trying to access admin routes → back to dashboard
  if (!isAdminHost && !isLocalhost && isAdminPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // Admin host landing on a non-admin path → send to /admin
  // BUT let /api/* pass through (OAuth callbacks, auth routes, etc.)
  if (isAdminHost && !isAdminPath && !isApiPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }

  // Protect dashboard routes with session check
  if (pathname.startsWith("/dashboard")) {
    const sessionToken = getSessionCookie(request);
    if (!sessionToken) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimisation)
     * - favicon.ico
     * - public files with an extension
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
