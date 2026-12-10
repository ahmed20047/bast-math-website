import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { db } from "@/lib/db";
import { saveRewardCodesAction } from "./actions";

// live scores — always render at request time

const MEDALS = ["🥇", "🥈", "🥉"];
const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary";

export default async function AdminLeaderboardPage() {
  await requireAdmin();
  const [bestPerQuiz, rewardRows] = await Promise.all([
    db.quizAttempt.groupBy({ by: ["studentId", "quizId"], _max: { score: true } }),
    db.setting.findMany({
      where: { key: { in: ["leaderboard:reward1", "leaderboard:reward2", "leaderboard:reward3"] } },
    }),
  ]);

  const totals = new Map<string, number>();
  for (const row of bestPerQuiz) {
    totals.set(row.studentId, (totals.get(row.studentId) ?? 0) + (row._max.score ?? 0));
  }
  const top = await db.student.findMany({
    where: { id: { in: [...totals.keys()] } },
    select: { id: true, name: true, phone: true },
  });
  const ranking = top
    .map((student) => ({ ...student, total: totals.get(student.id) ?? 0 }))
    .sort((a, b) => b.total - a.total);

  const byKey = new Map(rewardRows.map((r) => [r.key, r.value]));
  const rewards = [
    byKey.get("leaderboard:reward1") ?? "",
    byKey.get("leaderboard:reward2") ?? "",
    byKey.get("leaderboard:reward3") ?? "",
  ];

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">المتصدّرين والجوائز 🏆</h1>
      <p className="mt-2 text-sm text-muted">
        ترتيب الطلاب = مجموع أفضل درجة لكل طالب في كل اختبار. اكتب أكواد الخصم اللي بتتظهر لأول ٣ بس.
      </p>

      {/* reward codes */}
      <form action={saveRewardCodesAction} className="mt-6 flex flex-col gap-4 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-6">
        <h2 className="font-black text-amber-500">🎁 أكواد الجوائز (كوبونات خصم من صفحة الكوبونات)</h2>
        {[0, 1, 2].map((i) => (
          <label key={i} className="flex flex-col gap-1.5 text-sm">
            {MEDALS[i]} كود المركز {i + 1}
            <input
              name={`reward${i + 1}`}
              dir="ltr"
              defaultValue={rewards[i]}
              placeholder="TOP1"
              className={inputClass}
            />
          </label>
        ))}
        <button className="self-start rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">
          💾 حفظ الأكواد
        </button>
        <p className="text-xs text-muted">
          اعمل الكوبونات نفسها أولاً من صفحة <Link href="/admin/coupons" className="underline">الكوبونات</Link> — والكود بيظهر للمستحق بس في صفحة المتصدّرين
        </p>
      </form>

      {/* current ranking */}
      <h2 className="mt-8 text-lg font-black">الترتيب الحالي</h2>
      <div className="mt-3 flex flex-col gap-2">
        {ranking.slice(0, 10).map((person, i) => (
          <div key={person.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm">
            <span className="w-8 text-center text-lg font-black">{MEDALS[i] ?? i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-bold">{person.name}</span>
            <span dir="ltr" className="text-muted">{person.phone}</span>
            <span className="rounded-full bg-primary/10 px-3 py-1 font-black text-primary">
              {person.total.toLocaleString("ar-EG")}
            </span>
          </div>
        ))}
        {ranking.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            لسه مفيش محاولات اختبارات
          </p>
        )}
      </div>
    </div>
  );
}
