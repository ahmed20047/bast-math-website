"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { canWatch } from "@/lib/access";

/** student asks a private question about a lesson they can watch */
export async function askQuestionAction(_prev: string | null, formData: FormData) {
  const student = await requireStudent();
  const lessonId = String(formData.get("lessonId") ?? "");
  const question = String(formData.get("question") ?? "").trim();

  const lesson = await db.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return "الدرس مش موجود";
  if (question.length < 5) return "اكتب سؤالك بالتفصيل (٥ حروف على الأقل)";

  const access = await canWatch(student, lesson);
  if (!access.canWatch) return "لازم تكون مشترك في الصف ده";

  await db.lessonQuestion.create({
    data: { lessonId, studentId: student.id, question },
  });

  revalidatePath(`/watch/${lessonId}`);
  return null;
}
