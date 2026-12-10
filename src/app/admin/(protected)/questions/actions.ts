"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { notifyStudent } from "@/lib/notifications";

/** admin answers a student question — the student gets a notification */
export async function answerQuestionAction(formData: FormData) {
  await requireStaff();

  const questionId = String(formData.get("questionId") ?? "");
  const answer = String(formData.get("answer") ?? "").trim();
  if (!questionId || !answer) return;

  const question = await db.lessonQuestion.findUnique({
    where: { id: questionId },
    include: { lesson: true },
  });
  if (!question) return;

  await db.lessonQuestion.update({
    where: { id: questionId },
    data: { answer, answeredAt: new Date() },
  });

  await notifyStudent(
    question.studentId,
    "💬 المدرس رد على سؤالك!",
    `${question.lesson.title}: ${answer.slice(0, 80)}${answer.length > 80 ? "..." : ""}`,
    `/watch/${question.lessonId}`
  );

  revalidatePath("/admin/questions");
}

/** admin edits an already-posted reply (no re-notification) */
export async function updateAnswerAction(formData: FormData) {
  await requireStaff();

  const questionId = String(formData.get("questionId") ?? "");
  const answer = String(formData.get("answer") ?? "").trim();
  if (!questionId || !answer) return;

  await db.lessonQuestion.update({
    where: { id: questionId },
    data: { answer, answeredAt: new Date() },
  });

  revalidatePath("/admin/questions");
}

/** admin removes a question (and its reply) entirely */
export async function deleteQuestionAdminAction(questionId: string) {
  await requireStaff();
  await db.lessonQuestion.delete({ where: { id: questionId } });
  revalidatePath("/admin/questions");
}
