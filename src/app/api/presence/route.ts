import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudentSession } from "@/lib/session";

// Student presence heartbeat. The client (PWARegister script) pings this
// every 30s while a page is open; "online" = lastSeenAt within 90s.
// The current page path rides along in the same request so the admin panel
// can answer "what is this student doing right now?" — path is stored as-is
// (IDs only, no query strings) and shown only in the admin panel.
export async function POST(request: Request) {
  const session = await getStudentSession();
  if (!session.studentId) {
    return NextResponse.json({}, { status: 401 });
  }

  let currentPath: string | null = null;
  try {
    const body = (await request.json()) as { path?: string };
    // keep it short and query-free — strictly a page path like /watch/abc123
    if (typeof body?.path === "string" && body.path.startsWith("/") && body.path.length < 200) {
      currentPath = body.path.split("?")[0];
    }
  } catch {
    // no/invalid body — heartbeat still counts as presence
  }

  await db.student.update({
    where: { id: session.studentId },
    data: { lastSeenAt: new Date(), currentPath },
  });
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
