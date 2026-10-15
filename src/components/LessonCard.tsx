import Link from "next/link";

type LessonState = "preview" | "unlocked" | "locked";

export function LessonCard({
  lesson,
  state,
}: {
  lesson: { id: string; title: string; isReview: boolean; description?: string | null };
  state: LessonState;
}) {
  const badge = {
    preview: { text: "مجاني — شاهد الآن", cls: "bg-blue-500/10 text-blue-500" },
    unlocked: { text: "متاح", cls: "bg-green-500/10 text-green-500" },
    locked: { text: "🔒 مقفول", cls: "bg-muted/10 text-muted" },
  }[state];

  return (
    <div className="card flex items-center justify-between gap-4 p-5 hover:-translate-y-0.5">
      <div className="min-w-0">
        <h3 className="truncate font-bold">{lesson.title}</h3>
        <div className="mt-1.5 flex flex-wrap gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>
            {badge.text}
          </span>
          {lesson.isReview && (
            <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-500">
              مراجعة
            </span>
          )}
        </div>
      </div>
      {state === "locked" ? (
        <Link
          href="#subscribe"
          className="shrink-0 rounded-xl bg-primary/10 px-4 py-2 text-sm font-bold text-primary"
        >
          اشترك
        </Link>
      ) : (
        <Link
          href={`/watch/${lesson.id}`}
          className="shrink-0 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
        >
          ▶ شاهد
        </Link>
      )}
    </div>
  );
}
