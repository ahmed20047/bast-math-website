"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { validatePassword } from "@/lib/validation";

const BAN_DAYS: Record<string, number> = {
  day: 1,
  week: 7,
  month: 30,
};

export async function banStudentAction(formData: FormData) {
  await requireAdmin();

  const studentId = String(formData.get("studentId") ?? "");
  const choice = String(formData.get("choice") ?? "");
  if (!studentId) return;

  let bannedUntil: Date | null = null;
  if (choice === "lifetime") {
    bannedUntil = new Date("9999-12-31");
  } else if (choice in BAN_DAYS) {
    bannedUntil = new Date(Date.now() + BAN_DAYS[choice] * 86400000);
  }
  // choice === "unban" keeps bannedUntil null

  await db.student.update({ where: { id: studentId }, data: { bannedUntil } });
  revalidatePath("/admin/students");
}

/** sets the subscription's remaining duration: months + days from now */
export async function setSubscriptionDurationAction(formData: FormData) {
  await requireAdmin();

  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  const months = Math.max(0, parseInt(String(formData.get("months") ?? "0"), 10) || 0);
  const days = Math.max(0, parseInt(String(formData.get("days") ?? "0"), 10) || 0);

  if (!subscriptionId || (months === 0 && days === 0)) return;

  const expiresAt = new Date(Date.now() + (months * 30 + days) * 86400000);
  await db.subscription.update({ where: { id: subscriptionId }, data: { expiresAt } });
  revalidatePath("/admin/students");
}

/** admin unlocks a brute-force-locked account immediately */
export async function unlockStudentAction(studentId: string) {
  await requireAdmin();
  await db.student.update({
    where: { id: studentId },
    data: { failedLogins: 0, lockedUntil: null },
  });
  revalidatePath("/admin/students");
}

export async function toggleSubscriptionPauseAction(subscriptionId: string) {
  await requireAdmin();

  const sub = await db.subscription.findUnique({ where: { id: subscriptionId } });
  if (!sub) return;

  await db.subscription.update({
    where: { id: subscriptionId },
    data: { paused: !sub.paused },
  });
  revalidatePath("/admin/students");
}

export async function adminSetPasswordAction(formData: FormData) {
  await requireAdmin();

  const studentId = String(formData.get("studentId") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  if (!studentId || !validatePassword(newPassword)) return;

  await db.student.update({
    where: { id: studentId },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
  revalidatePath("/admin/students");
}
