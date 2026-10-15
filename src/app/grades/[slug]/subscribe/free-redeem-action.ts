"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { applySubscription } from "@/lib/access";

/**
 * Free-course coupon: activates the FULL subscription instantly —
 * no receipt, no admin approval. One redemption per student per coupon.
 */
export async function redeemFreeCouponAction(
  packageId: string,
  code: string
): Promise<{ ok: boolean; error?: string }> {
  const student = await requireStudent();
  const trimmed = code.trim().toUpperCase();

  const coupon = await db.coupon.findUnique({ where: { code: trimmed } });
  if (!coupon || !coupon.isActive || !coupon.grantsFree) {
    return { ok: false, error: "الكود ده مش كوبون مجاني صالح" };
  }

  const pkg = await db.package.findUnique({ where: { id: packageId }, include: { grade: true } });
  if (!pkg || !pkg.isActive) return { ok: false, error: "الباقة مش موجودة" };

  // one use per student per free coupon
  const already = await db.receipt.findFirst({
    where: { studentId: student.id, couponCode: trimmed },
  });
  if (already) {
    return { ok: false, error: "استخدمت الكود ده قبل كده" };
  }

  // record it as an approved receipt so the admin sees the redemption
  await db.receipt.create({
    data: {
      studentId: student.id,
      packageId,
      imagePath: "free-coupon",
      couponCode: trimmed,
      status: "APPROVED",
      decidedAt: new Date(),
      studentNote: "تفعيل فوري بكوبون مجاني",
    },
  });
  await db.coupon.update({
    where: { id: coupon.id },
    data: { usedCount: { increment: 1 } },
  });
  await applySubscription(student.id, pkg.id);

  redirect("/dashboard?free=1");
}
