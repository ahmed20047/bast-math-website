"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { applySubscription, rewardReferral } from "@/lib/access";
import { notifyStudent } from "@/lib/notifications";
import { requireAdmin } from "@/lib/auth";
import { unlink } from "fs/promises";
import path from "path";

export async function approveReceiptAction(receiptId: string) {
  await requireAdmin();

  const receipt = await db.receipt.findUnique({ where: { id: receiptId } });
  if (!receipt || receipt.status !== "PENDING") return;

  await db.$transaction([
    db.receipt.update({
      where: { id: receiptId },
      data: { status: "APPROVED", decidedAt: new Date() },
    }),
  ]);
  await applySubscription(receipt.studentId, receipt.packageId);
  await rewardReferral(receipt.studentId, receipt.packageId);

  const pkg = await db.package.findUnique({
    where: { id: receipt.packageId },
    include: { grade: true },
  });
  await notifyStudent(
    receipt.studentId,
    "✅ اشتراكك اتفعل!",
    `${pkg?.grade.name ?? ""} — باقتك اتبعت بنجاح، ابدأ من لوحتك`,
    "/dashboard"
  );

  // count coupon usage
  if (receipt.couponCode) {
    await db.coupon.updateMany({
      where: { code: receipt.couponCode },
      data: { usedCount: { increment: 1 } },
    });
  }

  revalidatePath("/admin/receipts");
  revalidatePath("/admin");
}

export async function rejectReceiptAction(receiptId: string, adminNote: string) {
  await requireAdmin();

  const receipt = await db.receipt.findUnique({ where: { id: receiptId } });
  if (!receipt || receipt.status !== "PENDING") return;

  await db.receipt.update({
    where: { id: receiptId },
    data: { status: "REJECTED", adminNote, decidedAt: new Date() },
  });
  await notifyStudent(
    receipt.studentId,
    "❌ طلب الدفع اترفض",
    adminNote || "راجع صورة الإيصال وجرب تاني",
    "/dashboard"
  );

  revalidatePath("/admin/receipts");
  revalidatePath("/admin");
}

export async function deleteReceiptAction(receiptId: string) {
  await requireAdmin();

  const receipt = await db.receipt.findUnique({ where: { id: receiptId } });
  if (!receipt) return;

  await db.receipt.delete({ where: { id: receiptId } });
  await unlink(path.join(process.cwd(), "uploads", "receipts", receipt.imagePath)).catch(
    () => {}
  );

  revalidatePath("/admin/receipts");
}
