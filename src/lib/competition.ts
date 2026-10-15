import { db } from "./db";

export type Period = "weekly" | "monthly" | "all";

const DAY = 86400000;

/** Monday 00:00 of the current week */
export function weekStart(now = new Date()): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = (d.getDay() + 6) % 7; // Monday = 0
  return new Date(d.getTime() - day * DAY);
}

export function weekEnd(now = new Date()): Date {
  return new Date(weekStart(now).getTime() + 7 * DAY);
}

export function monthStart(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export function monthEnd(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

export function periodStart(period: Period, now = new Date()): Date | null {
  if (period === "weekly") return weekStart(now);
  if (period === "monthly") return monthStart(now);
  return null;
}

/** ranking: each student's best score per quiz inside the period, summed */
export async function getRanking(period: Period, limit = 20) {
  const start = periodStart(period);
  const bestPerQuiz = await db.quizAttempt.groupBy({
    by: ["studentId", "quizId"],
    _max: { score: true },
    where: start ? { createdAt: { gte: start } } : undefined,
  });

  const totals = new Map<string, number>();
  for (const row of bestPerQuiz) {
    totals.set(row.studentId, (totals.get(row.studentId) ?? 0) + (row._max.score ?? 0));
  }

  const students = await db.student.findMany({
    where: { id: { in: [...totals.keys()] } },
    select: { id: true, name: true },
  });

  return students
    .map((s) => ({ ...s, total: totals.get(s.id) ?? 0 }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

/**
 * Lazy prize handout: whenever the site is visited after a period ended,
 * the finished period gets finalized exactly once — top 3 receive their
 * reward coupon personally + a notification.
 */
export async function finalizePeriodsIfDue(): Promise<void> {
  const now = new Date();
  await finalizeOne("weekly", weekKey(now), weekStart(now), weekEnd(now), now);
  await finalizeOne("monthly", monthKey(now), monthStart(now), monthEnd(now), now);
}

function weekKey(now: Date): string {
  // ISO week number
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week =
    1 + Math.round(((d.getTime() - firstThursday.getTime()) / DAY - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

function monthKey(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

async function finalizeOne(
  period: Period,
  currentKey: string,
  start: Date,
  end: Date,
  now: Date
) {
  const settingKey = `leaderboard:lastFinalized:${period}`;
  const stored = await db.setting.findUnique({ where: { key: settingKey } });
  if (stored?.value === currentKey) return; // already handled
  if (now < end) {
    // period still running — just remember we saw it
    return;
  }

  const ranking = await getRankingForRange(period, start, end, 3);
  const rewardCodes = await getRewardCodes();

  for (let i = 0; i < ranking.length && i < 3; i++) {
    const winner = ranking[i];
    const baseCode = rewardCodes[i];
    let prizeNote = "مبروك! 🎉";

    // clone the rank's reward coupon as a personal one for this winner
    if (baseCode) {
      const base = await db.coupon.findUnique({ where: { code: baseCode } });
      if (base) {
        const code = `GIFT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        await db.coupon.create({
          data: {
            code,
            discountPercent: base.discountPercent,
            ownerId: winner.id,
          },
        });
        prizeNote = `كودك الشخصي: ${code} (خصم ${base.discountPercent}%) — استخدمه في صفحة الاشتراك`;
      }
    }

    await db.notification.create({
      data: {
        studentId: winner.id,
        title: `${["🥇", "🥈", "🥉"][i]} كسبت المركز ${i + 1} في المسابقة ${period === "weekly" ? "الأسبوعية" : "الشهرية"}!`,
        body: `بداعت ${winner.total.toLocaleString("ar-EG")} نقطة. ${prizeNote}`,
        link: "/leaderboard",
      },
    });
  }

  await db.setting.upsert({
    where: { key: settingKey },
    update: { value: currentKey },
    create: { key: settingKey, value: currentKey },
  });
}

async function getRankingForRange(_period: Period, start: Date, end: Date, limit: number) {
  const bestPerQuiz = await db.quizAttempt.groupBy({
    by: ["studentId", "quizId"],
    _max: { score: true },
    where: { createdAt: { gte: start, lt: end } },
  });
  const totals = new Map<string, number>();
  for (const row of bestPerQuiz) {
    totals.set(row.studentId, (totals.get(row.studentId) ?? 0) + (row._max.score ?? 0));
  }
  const students = await db.student.findMany({
    where: { id: { in: [...totals.keys()] } },
    select: { id: true, name: true },
  });
  return students
    .map((s) => ({ ...s, total: totals.get(s.id) ?? 0 }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

async function getRewardCodes(): Promise<string[]> {
  const rows = await db.setting.findMany({
    where: { key: { in: ["leaderboard:reward1", "leaderboard:reward2", "leaderboard:reward3"] } },
  });
  const byKey = new Map(rows.map((r) => [r.key, r.value]));
  return [
    byKey.get("leaderboard:reward1") ?? "",
    byKey.get("leaderboard:reward2") ?? "",
    byKey.get("leaderboard:reward3") ?? "",
  ];
}

/** personal reward coupons won by this student, not used yet */
export async function getMyPrizes(studentId: string) {
  return db.coupon.findMany({
    where: { ownerId: studentId },
    orderBy: { createdAt: "desc" },
  });
}
