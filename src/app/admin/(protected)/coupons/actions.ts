"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function createCouponAction(formData: FormData) {
  await requireAdmin();

  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const discountPercent = parseInt(String(formData.get("discountPercent") ?? "0"), 10);
  const grantsFree = formData.get("grantsFree") === "on";

  if (!code) return;
  if (!grantsFree && (discountPercent < 1 || discountPercent > 90)) return;
  if (await db.coupon.findUnique({ where: { code } })) return; // duplicate

  await db.coupon.create({
    data: { code, discountPercent: grantsFree ? 100 : discountPercent, grantsFree },
  });
  revalidatePath("/admin/coupons");
}

export async function toggleCouponAction(couponId: string) {
  await requireAdmin();

  const coupon = await db.coupon.findUnique({ where: { id: couponId } });
  if (!coupon) return;

  await db.coupon.update({ where: { id: couponId }, data: { isActive: !coupon.isActive } });
  revalidatePath("/admin/coupons");
}

export async function deleteCouponAction(couponId: string) {
  await requireAdmin();
  await db.coupon.delete({ where: { id: couponId } });
  revalidatePath("/admin/coupons");
}
