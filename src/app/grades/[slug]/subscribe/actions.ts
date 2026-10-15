"use server";

import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { validateImage, isRealImage } from "@/lib/validation";

export async function createReceiptAction(_prev: string | null, formData: FormData) {
  const student = await requireStudent();
  const packageId = String(formData.get("packageId") ?? "");
  const note = String(formData.get("note") ?? "").trim() || null;
  const couponCode = String(formData.get("couponCode") ?? "").trim() || null;
  const image = formData.get("image");

  const pkg = await db.package.findUnique({ where: { id: packageId }, include: { grade: true } });
  if (!pkg || !pkg.isActive) return "الباقة مش موجودة";

  if (!(image instanceof File) || image.size === 0) {
    return "ارفع صورة إيصال التحويل الأول";
  }
  const imageError = validateImage(image);
  if (imageError) return imageError;
  if (!(await isRealImage(image))) return "الملف ده مش صورة حقيقية";

  // pending receipt per package: block duplicates waiting for review
  const pending = await db.receipt.findFirst({
    where: { studentId: student.id, packageId, status: "PENDING" },
  });
  if (pending) return "عندك طلب بنفس الباقة لسه فيه مراجعة — استنى موافقة الإدارة";

  const ext = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
  const fileName = `${randomUUID()}.${ext}`;
  const dir = path.join(process.cwd(), "uploads", "receipts");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), Buffer.from(await image.arrayBuffer()));

  await db.receipt.create({
    data: {
      studentId: student.id,
      packageId,
      imagePath: fileName,
      couponCode,
      studentNote: note,
    },
  });

  redirect("/dashboard?uploaded=1");
}
