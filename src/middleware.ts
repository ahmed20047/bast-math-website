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

// Landing-page mode (admin-toggleable): when ON, every public page is
// rewritten to /landing.html while /admin, /api and static assets keep
// working — so the admin can manage everything and switch it back off.
// Middleware runs in the edge runtime (no Prisma), so the flag is polled
// from the app's own /api/landing-mode endpoint with a short module cache.
const LANDING_CACHE_TTL_MS = 30_000;
let landingCache: { on: boolean; at: number } | null = null;

async function isLandingMode(req: NextRequest): Promise<boolean> {
  const now = Date.now();
  if (landingCache && now - landingCache.at < LANDING_CACHE_TTL_MS) {
    return landingCache.on;
  }
  try {
    // self-fetch the app's own endpoint directly (not the public origin —
    // NAT gateways often can't hairpin), so this works behind any proxy
    const base = `http://127.0.0.1:${process.env.PORT ?? 3000}`;
    const res = await fetch(new URL("/api/landing-mode", base), {
      cache: "no-store",
    });
    const { on } = (await res.json()) as { on: boolean };
    landingCache = { on, at: now };
    return on;
  } catch {
    return false; // API unreachable = platform is down anyway; fail open
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // pre-launch landing mode — only when the flag is ON
  if (await isLandingMode(req)) {
    // rewrite (URL stays "/") — never redirect, so students see a clean address
    return NextResponse.rewrite(new URL("/landing.html", req.url));
  }

  if (pathname.startsWith("/admin")) {
    // admin area is role-based on the student session — middleware only does
    // the cheap cookie check; the layout + pages verify the actual role.
    if (!req.cookies.get("bast_student")?.value) {
      return NextResponse.redirect(new URL("/login?next=/admin", req.url));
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
  // run on everything EXCEPT: the admin panel, APIs, Next internals, and the
  // landing assets themselves — those must stay reachable while mode is ON.
  matcher: [
    "/((?!api|admin|_next/static|_next/image|landing\\.html|promo\\.mp4|favicon\\.ico|robots\\.txt|sitemap\\.xml|icon\\.svg|manifest\\.webmanifest).*)",
  ],
};
