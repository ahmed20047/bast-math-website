import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { canWatch } from "@/lib/access";
import { getStudent } from "@/lib/auth";
import { LessonCard } from "@/components/LessonCard";

// live DB data — always render at request time
export const instant = false;

export default async function GradePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const grade = await db.grade.findUnique({
    where: { slug },
    include: { lessons: { orderBy: { order: "asc" } } },
  });
  if (!grade) notFound();

  const student = await getStudent();
  const hasLessons = grade.lessons.length > 0;

  // student's progress through this grade
  let watchedCount = 0;
  if (student && hasLessons) {
    watchedCount = await db.lessonView.count({
      where: {
        studentId: student.id,
        lessonId: { in: grade.lessons.map((l) => l.id) },
      },
    });
  }
  const progressPct = hasLessons ? Math.round((watchedCount / grade.lessons.length) * 100) : 0;

  const lessonsWithState = await Promise.all(
    grade.lessons.map(async (lesson) => {
      const access = await canWatch(student, lesson);
      const state = access.canWatch
        ? access.reason === "preview"
          ? "preview"
          : "unlocked"
        : "locked";
      return { lesson, state } as const;
    })
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/" className="text-sm text-muted hover:text-primary">
        → كل الصفوف
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black">{grade.name}</h1>
        <Link
          href={`/grades/${grade.slug}/subscribe`}
          className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground"
        >
          اشترك في الصف ده
        </Link>
      </div>

      {/* progress */}
      {student && hasLessons && (
        <div className="mt-6 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-sm font-bold">
            <span>📊 تقدمك في الصف ده</span>
            <span className="text-primary">
              {watchedCount.toLocaleString("ar-EG")} من{" "}
              {grade.lessons.length.toLocaleString("ar-EG")} درس ({progressPct}%)
            </span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {progressPct === 100 && (
            <p className="mt-2 text-sm font-bold text-amber-500">
              🏆 خلصت كل الدروس — شهادتك جاهزة في لوحتك!
            </p>
          )}
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3">
        {hasLessons ? (
          lessonsWithState.map(({ lesson, state }) => (
            <LessonCard key={lesson.id} lesson={lesson} state={state} />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted">
            <p className="text-lg font-bold">لسه مفيش دروس هنا</p>
            <p className="mt-1 text-sm">الدروس بتتضاف قريب — اشترك وهتوصلك تنبيهات</p>
          </div>
        )}
      </div>

      <div id="subscribe" className="mt-10 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center">
        <p className="font-bold">محتاج اشتراك لتشاهد كل الدروس</p>
        <Link
          href={`/grades/${grade.slug}/subscribe`}
          className="mt-3 inline-block rounded-xl bg-primary px-6 py-2.5 font-bold text-primary-foreground"
        >
          شوفي الباقات واشترك
        </Link>
      </div>
    </div>
  );
}
