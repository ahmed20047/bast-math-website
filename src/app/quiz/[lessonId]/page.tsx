import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { canWatch } from "@/lib/access";
import { getQuizAttemptStateAction } from "./actions";
import { QuizForm } from "./QuizForm";

// server-graded quiz — always renders at request time
export const instant = false;

export default async function QuizPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const student = await requireStudent();
  const { lessonId } = await params;

  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { grade: true, quiz: true },
  });
  if (!lesson?.quiz) notFound();

  const state = await getQuizAttemptStateAction(lessonId);
  if (!state || state.questions.length === 0) {
    // quiz exists but has no questions — admin is still building it
    notFound();
  }

  // subscribers (and preview lessons) only
  const access = await canWatch(student, lesson);
  if (!access.canWatch) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-5xl">🔒</p>
        <h1 className="mt-4 text-2xl font-black">الاختبار ده للمشتركين بس</h1>
        <Link
          href={`/grades/${lesson.grade.slug}/subscribe`}
          className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground"
        >
          اشترك الآن
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href={`/grades/${lesson.grade.slug}`} className="text-sm text-muted hover:text-primary">
        → {lesson.grade.name}
      </Link>
      <h1 className="animate-fade-up mt-3 text-3xl font-black">📝 {lesson.quiz.title}</h1>
      <p className="mt-2 text-sm text-muted">
        {state.questions.length.toLocaleString("ar-EG")} أسئلة • محاولتين: الأولى بالدرجة الكاملة
        والتانية على نص الدرجة — وبعدها يظهر الحل
        {lesson.quiz.timeLimitMin
          ? ` • مدة الاختبار: ${lesson.quiz.timeLimitMin.toLocaleString("ar-EG")} دقيقة`
          : ""}
      </p>

      <div className="mt-8">
        <QuizForm
          lessonId={lesson.id}
          questions={state.questions}
          timeLimitMin={lesson.quiz.timeLimitMin ?? null}
          attemptsUsed={state.attemptsUsed}
          bestScore={state.bestScore}
          maxScore={state.maxScore}
        />
      </div>
    </div>
  );
}
