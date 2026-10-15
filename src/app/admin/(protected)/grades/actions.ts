"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { parseYouTubeId } from "@/lib/youtube";
import { notifyGradeSubscribers } from "@/lib/notifications";
import { randomUUID } from "crypto";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";

export async function upsertGradeAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const order = parseInt(String(formData.get("order") ?? "0"), 10);

  if (!name || !slug || !order) return;

  if (id) {
    await db.grade.update({ where: { id }, data: { name, slug, order } });
  } else {
    const grade = await db.grade.create({ data: { name, slug, order } });
    // every new grade gets the 3 standard packages
    await db.package.createMany({
      data: [
        { gradeId: grade.id, type: "MONTHLY", pricePiastres: 15000, durationDays: 30 },
        { gradeId: grade.id, type: "THREE_MONTHS", pricePiastres: 40000, durationDays: 90 },
        { gradeId: grade.id, type: "REVIEWS_ONLY", pricePiastres: 20000, durationDays: 180 },
      ],
    });
  }

  revalidatePath("/admin/grades");
  revalidatePath("/");
}

export async function deleteGradeAction(id: string) {
  await requireAdmin();
  await db.grade.delete({ where: { id } });
  revalidatePath("/admin/grades");
  revalidatePath("/");
}

export async function upsertPackageAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const pricePiastres = Math.round(parseFloat(String(formData.get("priceEgp") ?? "0")) * 100);
  const durationDays = parseInt(String(formData.get("durationDays") ?? "0"), 10);
  const isActive = formData.get("isActive") === "on";

  if (!id || !pricePiastres || !durationDays) return;

  await db.package.update({ where: { id }, data: { pricePiastres, durationDays, isActive } });
  revalidatePath("/admin/grades");
  revalidatePath("/");
}

export async function upsertLessonAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const gradeId = String(formData.get("gradeId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const youtubeInput = String(formData.get("youtube") ?? "").trim();
  const isReview = formData.get("isReview") === "on";
  const isPreview = formData.get("isPreview") === "on";
  const order = parseInt(String(formData.get("order") ?? "0"), 10);

  if (!gradeId || !title || !order) return;

  const youtubeId = youtubeInput ? parseYouTubeId(youtubeInput) : null;
  if (youtubeInput && !youtubeId) return; // invalid URL — ignore silently

  const data = { gradeId, title, description, youtubeId, isReview, isPreview, order };

  if (id) {
    await db.lesson.update({ where: { id }, data });
  } else {
    await db.lesson.create({ data });
    // tell the grade's active subscribers about the new lesson
    const grade = await db.grade.findUnique({ where: { id: gradeId } });
    await notifyGradeSubscribers(
      gradeId,
      "📚 درس جديد اتضاف!",
      `${grade?.name ?? ""}: ${title}`,
      `/grades/${grade?.slug ?? ""}`
    );
  }

  revalidatePath("/admin/grades");
  revalidatePath("/");
}

/** upload a PDF ملزمة for a lesson */
export async function uploadLessonPdfAction(formData: FormData) {
  await requireAdmin();

  const lessonId = String(formData.get("lessonId") ?? "");
  const file = formData.get("pdf");
  if (!lessonId || !(file instanceof File) || file.size === 0) return;
  if (file.size > 10 * 1024 * 1024) return;
  if (!(await file.slice(0, 5).text()).startsWith("%PDF")) return; // real PDF only

  const lesson = await db.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return;

  const fileName = `${randomUUID()}.pdf`;
  const dir = path.join(process.cwd(), "uploads", "pdfs");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, fileName), Buffer.from(await file.arrayBuffer()));

  // remove the old file when replacing
  if (lesson.pdfPath) {
    await unlink(path.join(dir, lesson.pdfPath)).catch(() => {});
  }
  await db.lesson.update({ where: { id: lessonId }, data: { pdfPath: fileName } });

  revalidatePath("/admin/grades");
}

export async function deleteLessonPdfAction(lessonId: string) {
  await requireAdmin();
  const lesson = await db.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson?.pdfPath) return;
  await unlink(path.join(process.cwd(), "uploads", "pdfs", lesson.pdfPath)).catch(() => {});
  await db.lesson.update({ where: { id: lessonId }, data: { pdfPath: null } });
  revalidatePath("/admin/grades");
}

export async function deleteLessonAction(id: string) {
  await requireAdmin();
  await db.lesson.delete({ where: { id } });
  revalidatePath("/admin/grades");
  revalidatePath("/");
}
