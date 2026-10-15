"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { submitQuizAction, type QuizResult, type ReviewRow } from "./actions";
import { playSuccess, playError } from "@/lib/sounds";

type Question = { id: string; text: string; options: string[]; points: number };

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** ticking timer — auto-submits when it hits zero */
function Timer({ minutes, onExpire }: { minutes: number; onExpire: () => void }) {
  const [left, setLeft] = useState(minutes * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const danger = left <= 60;
  return (
    <div
      className={`sticky top-16 z-10 mx-auto mb-4 w-fit rounded-full px-6 py-2 text-lg font-black tabular-nums shadow-md ${
        danger ? "animate-pulse bg-red-500 text-white" : "bg-card border border-border"
      }`}
    >
      ⏱️ {pad(Math.floor(left / 60))}:{pad(left % 60)}
    </div>
  );
}

/** post-final-attempt answer key */
function Review({ rows }: { rows: ReviewRow[] }) {
  return (
    <div className="mt-6 flex flex-col gap-3">
      <h3 className="text-lg font-black">📋 الحل النموذجي</h3>
      {rows.map((row, i) => {
        const gotIt = row.picked === row.correctIndex;
        return (
          <div key={i} className={`rounded-2xl border p-5 text-sm ${gotIt ? "border-green-500/40 bg-green-500/5" : "border-red-500/40 bg-red-500/5"}`}>
            <p className="font-bold">
              {gotIt ? "✓" : "✗"} {i + 1}. {row.text}
              <span className="mr-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                {row.earned.toLocaleString("ar-EG")} / {row.points.toLocaleString("ar-EG")} درجة
              </span>
            </p>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {row.options.map((option, j) => (
                <p
                  key={j}
                  className={`rounded-lg px-3 py-1.5 ${
                    j === row.correctIndex
                      ? "bg-green-500/15 font-bold text-green-500"
                      : j === row.picked
                        ? "bg-red-500/15 text-red-500 line-through"
                        : "bg-muted/5 text-muted"
                  }`}
                >
                  {j === row.correctIndex ? "✓ " : j === row.picked ? "✗ إجابتك: " : ""}
                  {option}
                </p>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function QuizForm({
  lessonId,
  questions,
  timeLimitMin,
  attemptsUsed,
  bestScore,
  maxScore,
}: {
  lessonId: string;
  questions: Question[];
  timeLimitMin: number | null;
  attemptsUsed: number;
  bestScore: number | null;
  maxScore: number;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const attemptNumber: 1 | 2 = attemptsUsed === 0 ? 1 : 2;
  const isRetake = attemptNumber === 2;
  const answeredAll = Object.keys(answers).length === questions.length;

  const submit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const responses = questions.map((q, i) => ({
        questionId: q.id,
        pick: answers[i] ?? -1,
      }));
      const res = await submitQuizAction(lessonId, responses);
      if ("error" in res) {
        setError(res.error);
        playError();
      } else {
        setResult(res);
        if (Math.round((res.score / res.maxScore) * 100) >= 50) playSuccess();
        else playError();
      }
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, lessonId, questions]);

  // blocked: both attempts used
  if (attemptsUsed >= 2) {
    return (
      <div className="animate-fade-up rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-4xl">🔒</p>
        <h2 className="mt-3 text-xl font-black">خلصت محاولتك في الاختبار ده</h2>
        <p className="mt-2 text-sm text-muted">
          أفضل درجة حصلت عليها:{" "}
          <b className="text-primary">{(bestScore ?? 0).toLocaleString("ar-EG")}</b> من{" "}
          {maxScore.toLocaleString("ar-EG")}
        </p>
        <p className="mt-1 text-xs text-muted">النتيجة دي هي اللي محسوبة معاك في المتصدّرين 🏆</p>
      </div>
    );
  }

  // result screen
  if (result) {
    const pct = Math.round((result.score / result.maxScore) * 100);
    const emoji = pct === 100 ? "🏆" : pct >= 50 ? "👏" : "💪";
    return (
      <div className="animate-pop mx-auto rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-6xl">{emoji}</p>
        <h2 className="mt-4 text-2xl font-black">
          درجتك: {result.score.toLocaleString("ar-EG")} من {result.maxScore.toLocaleString("ar-EG")}
        </h2>
        {isRetake && (
          <p className="mt-1 text-xs text-muted">(المحاولة التانية محسوبة على نص الدرجة)</p>
        )}
        <div className="mx-auto mt-4 h-3 w-64 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-muted">
          {pct}% — {result.isBest ? "🎉 ده أفضل حصلت عليه!" : "أفضل درجة ليك محفوظة"}
        </p>

        {result.review ? (
          <Review rows={result.review} />
        ) : (
          result.canRetake && (
            <div className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-5">
              <p className="font-bold text-amber-600 dark:text-amber-400">
                🔄 في إجابات غلط — تنفع للمحاولة التانية والنهائية؟
              </p>
              <p className="mt-1 text-xs text-muted">
                خد بالك: المحاولة الجاية كل سؤال بيحسب <b>نص درجته</b> — وبعدها يظهرلك الحل
              </p>
              <button
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                  window.location.reload(); // reshuffles the questions
                }}
                className="mt-3 rounded-xl bg-amber-500 px-6 py-2.5 font-bold text-white transition-transform hover:scale-105 active:scale-95"
              >
                🔄 ابدأ المحاولة التانية
              </button>
            </div>
          )
        )}

        {!result.canRetake && attemptNumber === 1 && pct === 100 && (
          <p className="mt-4 rounded-xl bg-green-500/10 px-4 py-2.5 text-sm font-bold text-green-500">
            🎉 درجة كاملة من أول مرة — مش محتاج المحاولة التانية!
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/leaderboard" className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">
            🏆 شوف المتصدّرين
          </Link>
        </div>
      </div>
    );
  }

  // quiz screen
  return (
    <div>
      {isRetake && (
        <p className="mb-4 rounded-xl bg-amber-500/10 px-4 py-2.5 text-center text-sm font-bold text-amber-600 dark:text-amber-400">
          ⚠️ دي المحاولة التانية والنهائية — كل سؤال بيحسب نص درجته
        </p>
      )}
      {bestScore !== null && (
        <p className="mb-4 rounded-xl bg-primary/10 px-4 py-2.5 text-center text-sm font-bold text-primary">
          أفضل درجة ليك: {bestScore.toLocaleString("ar-EG")} من {maxScore.toLocaleString("ar-EG")}
        </p>
      )}

      {timeLimitMin && <Timer minutes={timeLimitMin} onExpire={submit} />}

      <div className="flex flex-col gap-5">
        {questions.map((question, qi) => (
          <div key={question.id} className="rounded-2xl border border-border bg-card p-6">
            <p className="font-black">
              {qi + 1}. {question.text}
              <span className="mr-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                {isRetake
                  ? `${(question.points / 2).toLocaleString("ar-EG")} درجة`
                  : `${question.points.toLocaleString("ar-EG")} درجة`}
              </span>
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {question.options.map((option, oi) => {
                const picked = answers[qi] === oi;
                return (
                  <button
                    key={oi}
                    onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                    className={`rounded-xl border-2 px-4 py-3 text-start transition-all ${
                      picked
                        ? "border-primary bg-primary/10 font-bold"
                        : "border-border bg-background hover:border-primary/40"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {error && (
          <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-center text-sm text-red-500">{error}</p>
        )}

        <button
          onClick={submit}
          disabled={!answeredAll || loading}
          className="rounded-xl bg-primary px-6 py-3.5 text-lg font-black text-primary-foreground transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-40"
        >
          {loading
            ? "جاري التصحيح..."
            : answeredAll
              ? `✅ سلّم الاختبار${isRetake ? " (المحاولة الأخيرة)" : ""}`
              : `جاوب على كل الأسئلة (${Object.keys(answers).length.toLocaleString("ar-EG")}/${questions.length.toLocaleString("ar-EG")})`}
        </button>
      </div>
    </div>
  );
}
