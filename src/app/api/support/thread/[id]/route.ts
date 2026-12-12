import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudent, isStaff } from "@/lib/auth";

// live chat read: fresh messages + whether the other side is typing.
// Access is verified per role — students see only their own thread.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const staff = await isStaff();
  const student = await getStudent();

  const thread = await db.supportThread.findUnique({
    where: { id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!thread) return NextResponse.json({}, { status: 404 });

  if (!staff && (!student || thread.studentId !== student.id)) {
    return NextResponse.json({}, { status: 404 });
  }

  const otherTyping =
    thread.typingSince !== null &&
    thread.typingBy !== null &&
    Date.now() - thread.typingSince.getTime() < 6000 &&
    ((thread.typingBy === "staff") !== staff);

  return NextResponse.json(
    {
      messages: thread.messages.map((m) => ({
        id: m.id,
        sender: m.sender,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
      })),
      otherTyping,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
