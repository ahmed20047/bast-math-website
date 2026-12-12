import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { SubmitButton } from "@/components/SubmitButton";
import { saveExamAction, toggleExamAction } from "./actions";

const inputClass =
  "rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary";

/** a single question editor block */
function QuestionBlock({ index }: { index: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <label className="flex flex-col gap-1.5 text-sm">
        السؤال {index + 1}
        <input name={`q${index}`} required className={`${inputClass} w-full`} placeholder="كم يساوي ٧ × ٨؟" />
      </label>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {["أ", "ب", "ج", "د"].map((label, ci) => (
          <label key={ci} className="flex items-center gap-2 text-sm">
            <input type="radio" name={`q${index}a`} value={ci} defaultChecked={ci === 0} className="accent-primary" title="الإجابة الصح" />
            <input name={`q${index}c${ci}`} required className={`${inputClass} w-full`} placeholder={`اختيار ${label}`} />
          </label>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted">اتأكد إن علامة ✅ على الإجابة الصح</p>
    </div>
  );
}

export default async function AdminExamsPage() {
  await requireAdmin();

  const grades = await db.grade.findMany({
    orderBy: { order: "asc" },
    include: {
      finalExam: { include: { questions: true, _count: { select: { attempts: true } } } },
    },
  });

  const inputW = `${inputClass} w-full`;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">الامتحانات الشاملة 📝</h1>
      <p className="mt-2 text-sm text-muted">
        امتحان لكل صف على المنهج كله — مؤقت، بيصحح نفسه، واللي يعدّي نسبة النجاح
        بياخد شهادة تفوق باسم المنصة أوتوماتيك.
      </p>

      <div className="mt-6 flex flex-col gap-5">
        {grades.map((grade) => {
          const exam = grade.finalExam;
          return (
            <details key={grade.id} className="rounded-2xl border border-border bg-card" open={!exam}>
              <summary className="flex cursor-pointer items-center justify-between gap-2 p-4 font-bold">
                <span>📘 {grade.name}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${exam?.isActive ? "bg-green-500/10 text-green-600 dark:text-green-400" : "bg-border text-muted"}`}>
                  {exam
                    ? exam.isActive
                      ? `🟢 مفتوح — ${exam.questions.length} سؤال`
                      : "⏸️ متوقف"
                    : "لسه مفيش امتحان"}
                </span>
              </summary>

              {exam && (
                <form action={toggleExamAction} className="px-4 pb-2">
                  <input type="hidden" name="gradeId" value={grade.id} />
                  <SubmitButton className="text-xs">
                    {exam.isActive ? "⏸️ وقّف الامتحان عن الطلاب" : "▶️ افتحه للطلاب"}
                  </SubmitButton>
                  <span className="mr-3 text-xs text-muted">
                    {exam._count.attempts.toLocaleString("ar-EG")} طالب امتحن
                  </span>
                </form>
              )}

              <form action={saveExamAction} className="flex flex-col gap-3 border-t border-border p-4">
                <input type="hidden" name="gradeId" value={grade.id} />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="col-span-1 flex flex-col gap-1 text-sm sm:col-span-3">
                    عنوان الامتحان
                    <input name="title" defaultValue={exam?.title ?? "الامتحان الشامل"} className={inputW} />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    ⏱️ الوقت (دقايق)
                    <input name="timeLimitMin" type="number" min={5} max={180} defaultValue={exam?.timeLimitMin ?? 30} className={inputW} />
                  </label>
                  <label className="flex flex-col gap-1 text-sm">
                    🎯 نسبة النجاح ٪
                    <input name="passPercent" type="number" min={10} max={100} defaultValue={exam?.passPercent ?? 50} className={inputW} />
                  </label>
                  <label className="flex items-end gap-2 pb-2 text-sm font-bold">
                    <input type="checkbox" name="isActive" defaultChecked={exam?.isActive ?? false} className="accent-primary" />
                    مفتوح للطلاب
                  </label>
                </div>

                {Array.from({ length: 5 }, (_, i) => (
                  <QuestionBlock key={i} index={i} />
                ))}

                <p className="text-xs text-muted">
                  اكتب ٥ أسئلة على الأقل — الامتحان مش هيظهر للطلاب غير كده. الحقول
                  الفاضية بتتساب.
                </p>
                <SubmitButton className="self-start">
                  💾 {exam ? "حدّث الامتحان" : "اعمل الامتحان"}
                </SubmitButton>
              </form>
            </details>
          );
        })}
      </div>
    </div>
  );
}
