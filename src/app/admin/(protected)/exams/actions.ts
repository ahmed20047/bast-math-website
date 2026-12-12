"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

/** create/replace the comprehensive exam for a grade, then open it to students */
export async function saveExamAction(formData: FormData) {
  await requireAdmin();

  const gradeId = String(formData.get("gradeId") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 120) || "الامتحان الشامل";
  const timeLimitMin = Math.min(180, Math.max(5, parseInt(String(formData.get("timeLimitMin") ?? "30"), 10)));
  const passPercent = Math.min(100, Math.max(10, parseInt(String(formData.get("passPercent") ?? "50"), 10)));
  const isActive = formData.get("isActive") === "on";
  if (!gradeId) return;

  // questions ride as indexed fields: q0..qN text + 4 choices + answer each
  const questions: { question: string; choices: string[]; answer: number; order: number }[] = [];
  for (let i = 0; ; i++) {
    const question = String(formData.get(`q${i}`) ?? "").trim();
    if (!question) break;
    const choices = [0, 1, 2, 3]
      .map((c) => String(formData.get(`q${i}c${c}`) ?? "").trim())
      .filter(Boolean);
    if (choices.length < 2) continue;
    const answer = Math.max(0, Math.min(choices.length - 1, parseInt(String(formData.get(`q${i}a`) ?? "0"), 10)));
    questions.push({ question, choices, answer, order: questions.length });
  }
  if (questions.length < 3) return; // no point in an empty exam

  await db.finalExam.upsert({
    where: { gradeId },
    update: { title, timeLimitMin, passPercent, isActive, updatedAt: new Date() },
    create: { gradeId, title, timeLimitMin, passPercent, isActive },
  });
  const exam = await db.finalExam.findUnique({ where: { gradeId } });
  if (!exam) return;

  // replace the question set wholesale — editing is idempotent
  await db.finalExamQuestion.deleteMany({ where: { examId: exam.id } });
  await db.finalExamQuestion.createMany({
    data: questions.map((q) => ({
      examId: exam.id,
      question: q.question,
      choices: JSON.stringify(q.choices),
      answer: q.answer,
      order: q.order,
    })),
  });

  revalidatePath("/admin/exams");
  revalidatePath(`/exam/${gradeId}`);
}

/** flip exam open/closed */
export async function toggleExamAction(formData: FormData) {
  await requireAdmin();
  const gradeId = String(formData.get("gradeId") ?? "");
  const exam = await db.finalExam.findUnique({ where: { gradeId } });
  if (!exam) return;
  await db.finalExam.update({
    where: { id: exam.id },
    data: { isActive: !exam.isActive },
  });
  revalidatePath("/admin/exams");
}
