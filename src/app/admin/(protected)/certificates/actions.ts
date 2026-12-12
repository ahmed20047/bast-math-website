"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { notifyStudent } from "@/lib/notifications";

/** admin issues a branded appreciation certificate to any student */
export async function issueCertificateAction(formData: FormData) {
  await requireAdmin();

  const studentId = String(formData.get("studentId") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 80) || "شهادة تقدير";
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 200);
  if (!studentId || !reason) return;

  const student = await db.student.findUnique({ where: { id: studentId } });
  if (!student) return;

  await db.certificate.create({
    data: {
      studentId,
      type: "APPRECIATION",
      title,
      body: reason,
      verifyCode: `BAST-AP-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 6)
        .toUpperCase()}`,
    },
  });

  await notifyStudent(
    studentId,
    `🎖️ ${title}`,
    `${reason} — شهادتك جاهزة في لوحتك`,
    "/dashboard"
  );

  revalidatePath("/admin/certificates");
}
