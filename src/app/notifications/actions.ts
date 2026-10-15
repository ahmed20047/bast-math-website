"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";

async function ownedNotification(notificationId: string) {
  const student = await requireStudent();
  const notification = await db.notification.findUnique({
    where: { id: notificationId },
  });
  // only your own notifications
  if (!notification || notification.studentId !== student.id) return null;
  return notification;
}

/** marks one notification read, then navigates to its link */
export async function openNotificationAction(formData: FormData) {
  const notificationId = String(formData.get("notificationId") ?? "");
  const link = String(formData.get("link") ?? "/dashboard");

  const notification = await ownedNotification(notificationId);
  if (notification && !notification.readAt) {
    await db.notification.update({
      where: { id: notification.id },
      data: { readAt: new Date() },
    });
  }
  revalidatePath("/notifications");
  redirect(link);
}

export async function markNotificationReadAction(notificationId: string) {
  const notification = await ownedNotification(notificationId);
  if (notification && !notification.readAt) {
    await db.notification.update({
      where: { id: notification.id },
      data: { readAt: new Date() },
    });
  }
  revalidatePath("/notifications");
}

export async function deleteNotificationAction(notificationId: string) {
  const notification = await ownedNotification(notificationId);
  if (notification) {
    await db.notification.delete({ where: { id: notification.id } });
  }
  revalidatePath("/notifications");
}

export async function markAllReadAction() {
  const student = await requireStudent();
  await db.notification.updateMany({
    where: { studentId: student.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidatePath("/notifications");
}

export async function clearAllNotificationsAction() {
  const student = await requireStudent();
  await db.notification.deleteMany({ where: { studentId: student.id } });
  revalidatePath("/notifications");
}
