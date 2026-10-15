import { db } from "./db";

const DAY = 86400000;

/** records points once — skips if the same reason was already awarded */
export async function awardPoints(
  studentId: string,
  points: number,
  reason: string
) {
  const existing = await db.pointsLog.findFirst({
    where: { studentId, reason },
  });
  if (existing) return; // reason strings carry unique ids when needed
  await db.pointsLog.create({ data: { studentId, points, reason } });
}

export async function getPoints(studentId: string): Promise<number> {
  const agg = await db.pointsLog.aggregate({
    where: { studentId },
    _sum: { points: true },
  });
  return agg._sum.points ?? 0;
}

/** distinct active days in the last `days` days (lessons or quizzes) */
export async function getActiveDays(studentId: string, days = 7): Promise<number> {
  const since = new Date(Date.now() - days * DAY);
  const viewDays = await db.lessonView.findMany({
    where: { studentId, lastWatchedAt: { gte: since } },
    select: { lastWatchedAt: true },
  });
  const quizDays = await db.quizAttempt.findMany({
    where: { studentId, createdAt: { gte: since } },
    select: { createdAt: true },
  });
  const unique = new Set<string>();
  for (const v of viewDays) unique.add(v.lastWatchedAt.toDateString());
  for (const q of quizDays) unique.add(q.createdAt.toDateString());
  return unique.size;
}

export type Badge = { emoji: string; name: string; earned: boolean };

/** badges computed live from stats — cheap enough at this scale */
export async function getBadges(studentId: string): Promise<Badge[]> {
  const [points, streak, quizCount] = await Promise.all([
    getPoints(studentId),
    getActiveDays(studentId, 7),
    db.quizAttempt.count({ where: { studentId } }),
  ]);

  return [
    { emoji: "🔥", name: "٧ أيام ورا بعض", earned: streak >= 7 },
    { emoji: "🧠", name: "أول ١٠٠ نقطة", earned: points >= 100 },
    { emoji: "📚", name: "حلّيت ٥ اختبارات", earned: quizCount >= 5 },
    { emoji: "⚡", name: "٢٥٠ نقطة — نجم", earned: points >= 250 },
  ];
}

/** total points across all students — for a live leaderboard later */
export async function getTopPoints(limit = 10) {
  const grouped = await db.pointsLog.groupBy({
    by: ["studentId"],
    _sum: { points: true },
    orderBy: { _sum: { points: "desc" } },
    take: limit,
  });
  const students = await db.student.findMany({
    where: { id: { in: grouped.map((g) => g.studentId) } },
    select: { id: true, name: true },
  });
  const byId = new Map(students.map((s) => [s.id, s.name]));
  return grouped.map((g) => ({
    name: byId.get(g.studentId) ?? "طالب",
    points: g._sum.points ?? 0,
  }));
}
