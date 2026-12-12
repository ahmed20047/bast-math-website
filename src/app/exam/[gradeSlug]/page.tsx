import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { submitExamAction } from "./actions";
import { ExamRunner } from "./ExamRunner";

export default async function ExamPage({
  params,
}: {
  params: Promise<{ gradeSlug: string }>;
}) {
  const student = await requireStudent();
  const { gradeSlug } = await params;

  const exam = await db.finalExam.findUnique({
    where: { gradeId: (await db.grade.findUnique({ where: { slug: gradeSlug } }))?.id ?? "" },
    include: { grade: true, questions: { orderBy: { order: "asc" } } },
  });
  if (!exam || !exam.isActive || exam.questions.length === 0) notFound();

  const attempt = await db.finalExamAttempt.findUnique({
    where: { examId_studentId: { examId: exam.id, studentId: student.id } },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-black">{exam.title}</h1>
      <p className="mt-2 text-muted">
        {exam.grade.name} · {exam.questions.length} سؤال · النجاح من {exam.passPercent}٪
      </p>

      {attempt ? (
        <div className="card mt-8 rounded-2xl p-8 text-center">
          <p className="text-6xl">{attempt.score / attempt.total * 100 >= exam.passPercent ? "🏆" : "📘"}</p>
          <h2 className="mt-4 text-2xl font-black">
            جبت {Math.round((attempt.score / attempt.total) * 100)}٪
            <span className="text-muted"> ({attempt.score} من {attempt.total})</span>
          </h2>
          <p className="mt-2 text-muted">
            {attempt.score / attempt.total * 100 >= exam.passPercent
              ? "مبروك 🎉 شهادة التقدير بتاعتك جاهزة في لوحتك — وقدّمها لصحابك!"
              : "مش مشكلة — راجع الدروس وراجعنا. انت قدها 🙌"}
          </p>
        </div>
      ) : (
        <ExamRunner
          examId={exam.id}
          timeLimitMin={exam.timeLimitMin}
          questions={exam.questions.map((q) => ({
            order: q.order,
            question: q.question,
            choices: JSON.parse(q.choices) as string[],
          }))}
          submitAction={submitExamAction}
        />
      )}
    </div>
  );
}
