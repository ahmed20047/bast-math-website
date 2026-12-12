import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudent, isStaff } from "@/lib/auth";

// Live chat read: fresh messages + the other side's typing preview + the
// other side's delivered/read stamps (WhatsApp-tick material). Each poll
// marks the VIEWER as delivered (and as read when their tab is visible).
// Access is verified per role — students see only their own thread.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const staff = await isStaff();
  const student = await getStudent();

  const existing = await db.supportThread.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({}, { status: 404 });

  if (!staff && (!student || existing.studentId !== student.id)) {
    return NextResponse.json({}, { status: 404 });
  }

  // viewer fetched the thread → delivered; visible tab → read (blue ticks)
  const visible = new URL(request.url).searchParams.get("visible") === "1";
  const now = new Date();
  const thread = await db.supportThread.update({
    where: { id },
    data: staff
      ? { staffDeliveredAt: now, ...(visible ? { staffReadAt: now } : {}) }
      : { studentDeliveredAt: now, ...(visible ? { studentReadAt: now } : {}) },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  const otherTyping =
    thread.typingSince !== null &&
    thread.typingBy !== null &&
    Date.now() - thread.typingSince.getTime() < 6000 &&
    (thread.typingBy === "staff") !== staff;

  const other = staff
    ? { readAt: thread.studentReadAt, deliveredAt: thread.studentDeliveredAt }
    : { readAt: thread.staffReadAt, deliveredAt: thread.staffDeliveredAt };

  return NextResponse.json(
    {
      messages: thread.messages.map((m) => ({
        id: m.id,
        sender: m.sender,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
      })),
      otherTyping,
      // the draft preview only makes sense while they're actually typing
      otherDraft: otherTyping ? thread.typingDraft ?? null : null,
      otherReadAt: other.readAt?.toISOString() ?? null,
      otherDeliveredAt: other.deliveredAt?.toISOString() ?? null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
