"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { notifyStudent } from "@/lib/notifications";

/** student submits the final exam — graded instantly, certificate if passed */
export async function submitExamAction(formData: FormData) {
  const student = await requireStudent();

  const examId = String(formData.get("examId") ?? "");
  if (!examId) return;

  const exam = await db.finalExam.findUnique({
    where: { id: examId },
    include: { questions: true, grade: true },
  });
  if (!exam || !exam.isActive) return;

  // one attempt per student
  const existing = await db.finalExamAttempt.findUnique({
    where: { examId_studentId: { examId, studentId: student.id } },
  });
  if (existing) return;

  // grade: answer fields are q<index> → choice index
  let score = 0;
  for (const q of exam.questions) {
    const picked = formData.get(`q${q.order}`);
    if (Number(picked) === q.answer) score++;
  }
  const total = exam.questions.length;

  await db.finalExamAttempt.create({
    data: {
      examId,
      studentId: student.id,
      score,
      total,
      finishedAt: new Date(),
    },
  });

  const percent = Math.round((score / total) * 100);
  const passed = percent >= exam.passPercent;

  if (passed) {
    // auto-issue the branded exam certificate
    await db.certificate.create({
      data: {
        studentId: student.id,
        type: "EXAM",
        title: "شهادة تفوق",
        body: `لحصوله على ${percent}٪ في الامتحان الشامل — ${exam.grade.name}`,
        verifyCode: `BAST-EX-${Date.now().toString(36).toUpperCase()}-${Math.random()
          .toString(36)
          .slice(2, 6)
          .toUpperCase()}`,
      },
    });
    await notifyStudent(
      student.id,
      "🏆 مبروك! شهادة تقدير",
      `جبت ${percent}٪ في امتحان ${exam.grade.name} — شهادتك جاهزة`,
      "/dashboard"
    );
  } else {
    await notifyStudent(
      student.id,
      "نتيجة الامتحان الشامل",
      `جبت ${percent}٪ — النجاح من ${exam.passPercent}٪. راجع دروسك وجرب تاني`,
      "/dashboard"
    );
  }

  revalidatePath(`/exam/${exam.grade.slug}`);
}
