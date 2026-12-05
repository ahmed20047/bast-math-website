import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Edge-level gate for fully-private areas: bounce anonymous visitors with a
// real HTTP redirect before any page rendering starts. Without this gate the
// layout-level requireAdmin/requireStudent redirect arrives mid-stream — Next
// already flushed a 200 and leaked partial page markup (nav labels, links) to
// the visitor, with the redirect buried in the RSC payload.
//
// Cookie presence is a cheap first check only — actual authorization still
// happens in each layout, where iron-session decrypts and verifies.
//
// /watch and /leaderboard are intentionally NOT gated: they render a friendly
// "log in" view for anonymous users via getStudent().

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    if (!req.cookies.get("bast_admin")?.value) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  // student areas (all use requireStudent)
  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/notifications") ||
    pathname.startsWith("/quiz") ||
    pathname.startsWith("/certificate") ||
    /^\/grades\/[^/]+\/subscribe$/.test(pathname)
  ) {
    if (!req.cookies.get("bast_student")?.value) {
      const login = new URL("/login", req.url);
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/notifications/:path*",
    "/quiz/:path*",
    "/certificate/:path*",
    "/grades/:path/subscribe",
  ],
};
