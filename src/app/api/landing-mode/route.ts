import { NextResponse } from "next/server";
import { getLandingMode } from "@/lib/settings";

// middleware (edge) can't use Prisma, so it polls this public endpoint to
// decide whether to rewrite public pages to the landing page. The response
// is just a boolean — nothing sensitive.
export async function GET() {
  const on = await getLandingMode();
  return NextResponse.json(
    { on },
    { headers: { "Cache-Control": "no-store" } }
  );
}
