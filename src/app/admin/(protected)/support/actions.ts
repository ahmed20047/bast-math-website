"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { notifyStudent } from "@/lib/notifications";

/** teacher accepts — the chat becomes two-way and the student is told */
export async function acceptThreadAction(formData: FormData) {
  const staff = await requireStaff();

  const threadId = String(formData.get("threadId") ?? "");
  if (!threadId) return;

  const thread = await db.supportThread.findUnique({ where: { id: threadId } });
  if (!thread || thread.status !== "PENDING") return;

  await db.supportThread.update({
    where: { id: threadId },
    data: { status: "OPEN", decidedBy: staff.name, updatedAt: new Date() },
  });

  await notifyStudent(
    thread.studentId,
    "✅ المستر وافق على محادثتك",
    `«${thread.subject}» — تقدر تكلم المستر دلوقتي من صفحة «كلم المستر».`,
    "/support"
  );

  revalidatePath("/admin/support");
  revalidatePath("/support");
}

/** teacher declines — student sees "تم الاطلاع", no chat opens */
export async function rejectThreadAction(formData: FormData) {
  await requireStaff();

  const threadId = String(formData.get("threadId") ?? "");
  if (!threadId) return;

  const thread = await db.supportThread.findUnique({ where: { id: threadId } });
  if (!thread || thread.status !== "PENDING") return;

  await db.supportThread.update({
    where: { id: threadId },
    data: { status: "REJECTED", updatedAt: new Date() },
  });

  await notifyStudent(
    thread.studentId,
    "تم الاطلاع على رسالتك",
    `«${thread.subject}» — شكرًا لرسالتك.`,
    "/support"
  );

  revalidatePath("/admin/support");
  revalidatePath("/support");
}

/** staff replies inside an OPEN thread */
export async function staffReplyAction(formData: FormData) {
  const staff = await requireStaff();

  const threadId = String(formData.get("threadId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!threadId || !body || body.length > 1000) return;

  const thread = await db.supportThread.findUnique({ where: { id: threadId } });
  if (!thread || thread.status !== "OPEN") return;

  await db.supportMessage.create({
    data: { threadId, sender: "staff", body },
  });
  await db.supportThread.update({
    where: { id: threadId },
    data: { updatedAt: new Date() },
  });

  await notifyStudent(
    thread.studentId,
    "💬 المستر رد عليك!",
    body.slice(0, 90) + (body.length > 90 ? "…" : ""),
    "/support"
  );

  revalidatePath("/admin/support");
  revalidatePath("/support");
}

/** staff closes a resolved thread */
export async function staffCloseThreadAction(formData: FormData) {
  await requireStaff();
  const threadId = String(formData.get("threadId") ?? "");
  if (!threadId) return;

  const thread = await db.supportThread.findUnique({ where: { id: threadId } });
  if (!thread || thread.status !== "OPEN") return;

  await db.supportThread.update({
    where: { id: threadId },
    data: { status: "CLOSED", updatedAt: new Date() },
  });

  await notifyStudent(thread.studentId, "المحادثة اتقفلت", `«${thread.subject}»`, "/support");

  revalidatePath("/admin/support");
  revalidatePath("/support");
}
