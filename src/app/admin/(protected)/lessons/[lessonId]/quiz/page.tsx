import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { createQuizAction, updateQuizAction, addQuestionAction, deleteQuestionAction, deleteQuizAction } from "./actions";

const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary";

export default async function AdminQuizPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  await requireAdmin();
  const { lessonId } = await params;
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      grade: true,
      quiz: { include: { questions: { orderBy: { order: "asc" } }, attempts: true } },
    },
  });
  if (!lesson) notFound();

  const quiz = lesson.quiz;
  const maxScore = quiz?.questions.reduce((sum, q) => sum + q.points, 0) ?? 0;
  const bestAttempt = quiz?.attempts.length
    ? Math.max(...quiz.attempts.map((a) => a.score))
    : 0;

  return (
    <div className="max-w-3xl">
      <Link href={`/admin/grades/${lesson.gradeId}`} className="text-sm text-muted hover:text-primary">
        → رجوع لدروس {lesson.grade.name}
      </Link>
      <h1 className="mt-2 text-2xl font-black">📝 اختبار: {lesson.title}</h1>

      {!quiz ? (
        /* create quiz */
        <form action={createQuizAction} className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
          <input type="hidden" name="lessonId" value={lesson.id} />
          <p className="text-sm text-muted">الدرس ده معندوش اختبار — اعمل واحد:</p>
          <label className="flex flex-col gap-1.5 text-sm">
            عنوان الاختبار
            <input name="title" defaultValue={`اختبار: ${lesson.title}`} className={inputClass} />
          </label>
          <label className="flex w-56 flex-col gap-1.5 text-sm">
            ⏱️ مدة الاختبار بالدقايق (اختياري)
            <input name="timeLimitMin" type="number" min={1} placeholder="مثلاً 10 — سيبها فاضية لو من غير وقت" className={inputClass} />
          </label>
          <button className="self-start rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">
            + إنشاء الاختبار
          </button>
        </form>
      ) : (
        <>
          {/* quiz summary */}
          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5 text-sm">
            <span className="rounded-full bg-primary/10 px-3 py-1 font-bold text-primary">
              {quiz.questions.length} سؤال
            </span>
            <span className="rounded-full bg-green-500/10 px-3 py-1 font-bold text-green-500">
              الدرجة الكاملة {maxScore}
            </span>
            <span className="rounded-full bg-amber-500/10 px-3 py-1 font-bold text-amber-500">
              {quiz.attempts.length} محاولة • أعلى درجة {bestAttempt}
            </span>
            {quiz.timeLimitMin && (
              <span className="rounded-full bg-sky-500/10 px-3 py-1 font-bold text-sky-500">
                ⏱️ {quiz.timeLimitMin} دقيقة
              </span>
            )}
            <form
              action={async () => {
                "use server";
                await deleteQuizAction(quiz.id);
              }}
              className="mr-auto"
            >
              <button className="rounded-xl bg-red-500/10 px-4 py-2 text-xs font-bold text-red-500">
                حذف الاختبار كله
              </button>
            </form>
          </div>

          {/* quiz settings */}
          <form action={updateQuizAction} className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-5">
            <input type="hidden" name="quizId" value={quiz.id} />
            <label className="flex flex-col gap-1.5 text-sm">
              عنوان الاختبار
              <input name="title" required defaultValue={quiz.title} className={inputClass} />
            </label>
            <label className="flex w-56 flex-col gap-1.5 text-sm">
              ⏱️ المدة بالدقايق (فاضية = من غير وقت)
              <input name="timeLimitMin" type="number" min={1} defaultValue={quiz.timeLimitMin ?? ""} className={inputClass} />
            </label>
            <button className="rounded-xl bg-primary/10 px-5 py-2.5 text-sm font-bold text-primary">
              حفظ الإعدادات
            </button>
          </form>

          {/* questions list */}
          <div className="mt-6 flex flex-col gap-3">
            {quiz.questions.map((question, i) => {
              const options: string[] = JSON.parse(question.options);
              return (
                <div key={question.id} className="rounded-2xl border border-border bg-card p-5 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-bold">
                      {i + 1}. {question.text}
                      <span className="mr-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        {question.points} درجة
                      </span>
                    </p>
                    <form
                      action={async () => {
                        "use server";
                        await deleteQuestionAction(question.id);
                      }}
                    >
                      <button className="text-xs font-bold text-red-500 hover:underline">حذف</button>
                    </form>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {options.map((option, j) => (
                      <p
                        key={j}
                        className={`rounded-lg px-3 py-1.5 ${
                          j === question.correctIndex
                            ? "bg-green-500/10 font-bold text-green-500"
                            : "bg-muted/5 text-muted"
                        }`}
                      >
                        {j === question.correctIndex ? "✓ " : ""}
                        {option}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
            {quiz.questions.length === 0 && (
              <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted">
                مفيش أسئلة لسه — ضيف أول سؤال من تحت
              </p>
            )}
          </div>

          {/* add question */}
          <form action={addQuestionAction} className="mt-8 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <input type="hidden" name="quizId" value={quiz.id} />
            <h2 className="text-lg font-black">+ سؤال جديد</h2>
            <label className="flex flex-col gap-1.5 text-sm">
              نص السؤال
              <input name="text" required className={inputClass} placeholder="كم يساوي ٢ + ٢؟" />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                الاختيار ١
                <input name="option0" required className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                الاختيار ٢
                <input name="option1" required className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                الاختيار ٣ (اختياري)
                <input name="option2" className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                الاختيار ٤ (اختياري)
                <input name="option3" className={inputClass} />
              </label>
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1.5 text-sm">
                الإجابة الصحيحة
                <select name="correctIndex" className={inputClass}>
                  <option value="0">الاختيار ١</option>
                  <option value="1">الاختيار ٢</option>
                  <option value="2">الاختيار ٣</option>
                  <option value="3">الاختيار ٤</option>
                </select>
              </label>
              <label className="flex w-28 flex-col gap-1.5 text-sm">
                درجة السؤال
                <input name="points" type="number" min={1} defaultValue={10} className={inputClass} />
              </label>
              <button className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">
                + إضافة السؤال
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
