import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudentSession } from "@/lib/session";

// Student presence heartbeat. The client (PWARegister script) pings this
// every 30s while a page is open; "online" = lastSeenAt within 90s.
// Cheap single-column update — no session decryption needed beyond the id.
export async function POST() {
  const session = await getStudentSession();
  if (!session.studentId) {
    return NextResponse.json({}, { status: 401 });
  }
  await db.student.update({
    where: { id: session.studentId },
    data: { lastSeenAt: new Date() },
  });
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
