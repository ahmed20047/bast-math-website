"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { notifyStudent } from "@/lib/notifications";

const MAX_LEN = 1000;

/** student opens a new thread (or sends the first message of a reopened one) */
export async function openThreadAction(formData: FormData) {
  const student = await requireStudent();

  const subject = String(formData.get("subject") ?? "").trim().slice(0, 120);
  const body = String(formData.get("body") ?? "").trim();
  if (!subject || !body || body.length > MAX_LEN) return;

  // one active thread per student — keeps the admin queue sane
  const existing = await db.supportThread.findFirst({
    where: { studentId: student.id, status: { in: ["PENDING", "OPEN"] } },
  });
  if (existing) return;

  await db.supportThread.create({
    data: {
      studentId: student.id,
      subject,
      status: "PENDING",
      messages: { create: { sender: "student", body } },
    },
  });

  revalidatePath("/support");
  revalidatePath("/admin/support");
}

/** student replies inside an accepted (OPEN) thread */
export async function studentReplyAction(formData: FormData) {
  const student = await requireStudent();

  const threadId = String(formData.get("threadId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!threadId || !body || body.length > MAX_LEN) return;

  const thread = await db.supportThread.findUnique({ where: { id: threadId } });
  if (!thread || thread.studentId !== student.id || thread.status !== "OPEN") return;

  await db.supportMessage.create({
    data: { threadId, sender: "student", body },
  });
  await db.supportThread.update({
    where: { id: threadId },
    data: { updatedAt: new Date() },
  });

  // tell the staff a reply landed
  const admins = await db.student.findMany({
    where: { role: { in: ["ADMIN", "MODERATOR"] } },
    select: { id: true },
  });
  for (const a of admins) {
    await db.notification.create({
      data: {
        studentId: a.id,
        title: "💬 رد جديد من طالب",
        body: `${student.name} رد في محادثة: ${thread.subject}`.slice(0, 120),
        link: `/admin/support`,
      },
    });
  }

  revalidatePath("/support");
  revalidatePath("/admin/support");
}

/** student closes their own thread when the issue is resolved */
export async function closeThreadAction(formData: FormData) {
  const student = await requireStudent();
  const threadId = String(formData.get("threadId") ?? "");
  if (!threadId) return;

  const thread = await db.supportThread.findUnique({ where: { id: threadId } });
  if (!thread || thread.studentId !== student.id) return;

  await db.supportThread.update({
    where: { id: threadId },
    data: { status: "CLOSED", updatedAt: new Date() },
  });

  revalidatePath("/support");
  revalidatePath("/admin/support");
}
