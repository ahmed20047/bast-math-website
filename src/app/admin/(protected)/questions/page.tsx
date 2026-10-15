import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { answerQuestionAction } from "./actions";
import { AnsweredActions } from "./AnsweredActions";

// live questions — always render at request time
export const instant = false;

const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary";

export default async function AdminQuestionsPage() {
  const questions = await db.lessonQuestion.findMany({
    include: { student: true, lesson: { include: { grade: true } } },
    orderBy: { createdAt: "desc" },
  });

  const pending = questions.filter((q) => !q.answer);
  const answered = questions.filter((q) => q.answer);

  const card = (q: (typeof questions)[number]) => (
    <div
      key={q.id}
      className={`rounded-2xl border p-5 ${q.answer ? "border-border bg-card" : "border-amber-500/40 bg-amber-500/5"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-black">
            {q.student.name}
            {!q.answer && (
              <span className="mr-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                مستني رد
              </span>
            )}
          </p>
          <p dir="ltr" className="text-xs text-muted">{q.student.phone}</p>
        </div>
        <div className="text-left text-xs text-muted">
          <Link href={`/watch/${q.lessonId}`} className="font-bold text-primary hover:underline">
            {q.lesson.title}
          </Link>
          <p>{q.lesson.grade.name} • {formatDate(q.createdAt)}</p>
        </div>
      </div>

      <p className="mt-3 rounded-xl bg-muted/10 px-4 py-2.5 text-sm">❓ {q.question}</p>

      {q.answer ? (
        <>
          <p className="mt-3 rounded-xl bg-green-500/10 px-4 py-2.5 text-sm">
            <b className="text-green-600 dark:text-green-400">رد المدرس:</b> {q.answer}
          </p>
          <AnsweredActions questionId={q.id} answer={q.answer} />
        </>
      ) : (
        <form action={answerQuestionAction} className="mt-3 flex flex-wrap gap-2">
          <input type="hidden" name="questionId" value={q.id} />
          <input
            name="answer"
            required
            placeholder="اكتب ردك هنا — هيوصله إشعار بالرد"
            className={`input flex-1`}
          />
          <button className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground">
            📨 إرسال الرد
          </button>
        </form>
      )}
    </div>
  );

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">أسئلة الطلاب ❓</h1>

      <h2 className="mt-6 text-lg font-black text-amber-500">مستنية ردك ({pending.length})</h2>
      <div className="mt-3 flex flex-col gap-4">
        {pending.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            مفيش أسئلة مستنية — تمام ✅
          </p>
        )}
        {pending.map(card)}
      </div>

      {answered.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-black text-muted">اتردت ({answered.length})</h2>
          <div className="mt-3 flex flex-col gap-4 opacity-75">{answered.map(card)}</div>
        </>
      )}

      <style>{`.input { border-radius: 0.75rem; border: 1px solid var(--border); background: var(--background); padding: 0.6rem 0.9rem; font-size: 0.875rem; outline: none; } .input:focus { border-color: var(--primary); }`}</style>
    </div>
  );
}
