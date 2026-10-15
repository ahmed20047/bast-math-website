"use server";

import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";

/** validates a coupon code; free coupons return grantsFree instead of a percent */
export async function validateCouponAction(
  code: string
): Promise<
  | { ok: true; percent: number; grantsFree: boolean }
  | { ok: false; error: string }
> {
  const student = await requireStudent();
  const trimmed = code.trim().toUpperCase();
  if (!trimmed) return { ok: false, error: "اكتب الكود الأول" };

  const coupon = await db.coupon.findUnique({ where: { code: trimmed } });
  if (!coupon || !coupon.isActive) return { ok: false, error: "الكود ده مش صالح" };

  // personal coupon — only its owner may use it
  if (coupon.ownerId && coupon.ownerId !== student.id) {
    return { ok: false, error: "الكود ده شخصي لمكافأة متصدّر" };
  }

  return { ok: true, percent: coupon.discountPercent, grantsFree: coupon.grantsFree };
}
