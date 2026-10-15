"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

function parseOptions(raw: string[]): string[] {
  const clean = raw.map((o) => o.trim()).filter(Boolean);
  return clean.length >= 2 ? clean : [];
}

function readTimeLimit(formData: FormData): number | null {
  const value = parseInt(String(formData.get("timeLimitMin") ?? "0"), 10);
  return Number.isFinite(value) && value >= 1 ? value : null;
}

export async function createQuizAction(formData: FormData) {
  await requireAdmin();

  const lessonId = String(formData.get("lessonId") ?? "");
  const title = String(formData.get("title") ?? "").trim() || "اختبار الدرس";
  const timeLimitMin = readTimeLimit(formData);
  if (!lessonId) return;

  const lesson = await db.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return;

  // one quiz per lesson — create or update the settings
  await db.quiz.upsert({
    where: { lessonId },
    update: { title, timeLimitMin },
    create: { lessonId, title, timeLimitMin },
  });

  revalidatePath(`/admin/lessons/${lessonId}/quiz`);
}

/** update title / time limit of an existing quiz */
export async function updateQuizAction(formData: FormData) {
  await requireAdmin();

  const quizId = String(formData.get("quizId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const timeLimitMin = readTimeLimit(formData);
  if (!quizId || !title) return;

  await db.quiz.update({ where: { id: quizId }, data: { title, timeLimitMin } });
  const quiz = await db.quiz.findUnique({ where: { id: quizId } });
  revalidatePath(`/admin/lessons/${quiz?.lessonId ?? ""}/quiz`);
}

export async function addQuestionAction(formData: FormData) {
  await requireAdmin();

  const quizId = String(formData.get("quizId") ?? "");
  const text = String(formData.get("text") ?? "").trim();
  const options = parseOptions([
    String(formData.get("option0") ?? ""),
    String(formData.get("option1") ?? ""),
    String(formData.get("option2") ?? ""),
    String(formData.get("option3") ?? ""),
  ]);
  const correctIndex = parseInt(String(formData.get("correctIndex") ?? "0"), 10);
  const points = parseInt(String(formData.get("points") ?? "10"), 10);

  const quiz = await db.quiz.findUnique({ where: { id: quizId }, include: { questions: true } });
  if (!quiz || !text || options.length < 2) return;
  if (correctIndex < 0 || correctIndex >= options.length) return;

  await db.quizQuestion.create({
    data: {
      quizId,
      text,
      options: JSON.stringify(options),
      correctIndex,
      points: points > 0 ? points : 10,
      order: quiz.questions.length + 1,
    },
  });

  revalidatePath(`/admin/lessons/${quiz.lessonId}/quiz`);
}

export async function deleteQuestionAction(questionId: string) {
  await requireAdmin();
  await db.quizQuestion.delete({ where: { id: questionId } });
  revalidatePath("/admin/lessons");
}

export async function deleteQuizAction(quizId: string) {
  await requireAdmin();
  await db.quiz.delete({ where: { id: quizId } });
  revalidatePath("/admin/lessons");
}
