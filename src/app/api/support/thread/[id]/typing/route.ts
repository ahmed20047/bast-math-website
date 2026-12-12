import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudent, isStaff } from "@/lib/auth";

// "I'm typing" heartbeat + live draft preview. The flag lives 6s server-side
// (client refreshes ~every 2-3s while typing); an empty draft explicitly stops
// the indicator (cleared on send or when the input is emptied).
export async function POST(
  request: Request,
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

  let draft = undefined as string | undefined;
  try {
    const body = (await request.json()) as { draft?: string };
    if (typeof body?.draft === "string") draft = body.draft.slice(0, 1000);
  } catch {
    // no body — plain typing ping
  }

  const now = new Date();
  const who = staff ? "staff" : "student";

  await db.supportThread.update({
    where: { id },
    data:
      draft === ""
        ? { typingSince: null, typingBy: null, typingDraft: null } // explicit stop
        : {
            typingSince: now,
            typingBy: who,
            ...(draft !== undefined ? { typingDraft: draft } : {}),
          },
  });

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
