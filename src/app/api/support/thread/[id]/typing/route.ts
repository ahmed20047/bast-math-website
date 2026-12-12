import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudent, isStaff } from "@/lib/auth";

// "I'm typing" heartbeat — the flag lives 6s server-side, refreshed on each
// keystroke burst (client throttles to one call per 3s).
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const staff = await isStaff();
  const student = await getStudent();

  const thread = await db.supportThread.findUnique({ where: { id } });
  if (!thread) return NextResponse.json({}, { status: 404 });

  if (!staff && (!student || thread.studentId !== student.id)) {
    return NextResponse.json({}, { status: 404 });
  }
  // students can only type into OPEN threads; staff type into OPEN too
  if (thread.status !== "OPEN") return NextResponse.json({}, { status: 409 });

  await db.supportThread.update({
    where: { id },
    data: { typingSince: new Date(), typingBy: staff ? "staff" : "student" },
  });

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
