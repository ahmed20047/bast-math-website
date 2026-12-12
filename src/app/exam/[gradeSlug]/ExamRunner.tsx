"use client";

import { useEffect, useState } from "react";

type Q = { order: number; question: string; choices: string[] };

/**
 * Timed exam shell: countdown at the top, auto-submit at zero. Answers ride
 * in a single form so the server action grades everything in one request.
 */
export function ExamRunner({
  examId,
  timeLimitMin,
  questions,
  submitAction,
}: {
  examId: string;
  timeLimitMin: number;
  questions: Q[];
  submitAction: (formData: FormData) => void | Promise<void>;
}) {
  const [left, setLeft] = useState(timeLimitMin * 60);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);

  // time's up → auto-submit whatever is filled
  useEffect(() => {
    if (left > 0 || submitting) return;
    const form = document.getElementById("exam-form") as HTMLFormElement | null;
    if (form) {
      setSubmitting(true);
      form.requestSubmit();
    }
  }, [left, submitting]);

  const mm = Math.max(0, Math.floor(left / 60));
  const ss = Math.max(0, left % 60);
  const danger = left < 60;

  return (
    <form id="exam-form" action={submitAction} onSubmit={() => setSubmitting(true)} className="mt-6 flex flex-col gap-5">
      <input type="hidden" name="examId" value={examId} />

      {/* sticky countdown */}
      <div
        className={`sticky top-20 z-10 mx-auto flex items-center gap-2 rounded-full px-5 py-2 font-black tabular-nums ${
          danger ? "animate-pulse bg-red-500/15 text-red-500" : "bg-primary/10 text-primary"
        }`}
      >
        ⏱️ {mm.toLocaleString("ar-EG")}:{ss.toLocaleString("ar-EG", { minimumIntegerDigits: 2 })}
      </div>

      {questions.map((q, i) => (
        <div key={q.order} className="card rounded-2xl p-5">
          <p className="font-bold">
            <span className="ml-2 text-primary">س{i + 1}:</span>
            {q.question}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {q.choices.map((c, ci) => (
              <label key={ci} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background p-2.5 text-sm transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/10">
                <input type="radio" name={`q${q.order}`} value={ci} required={i === 0} className="accent-primary" />
                {c}
              </label>
            ))}
          </div>
        </div>
      ))}

      <button
        type="submit"
        disabled={submitting}
        className="self-center rounded-xl bg-primary px-10 py-3 font-black text-primary-foreground shadow-lg disabled:opacity-50"
      >
        {submitting ? "بنصحح…" : "📝 سلّم الامتحان"}
      </button>
    </form>
  );
}
