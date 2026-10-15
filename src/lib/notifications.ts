import { db } from "./db";

export async function notifyStudent(
  studentId: string,
  title: string,
  body?: string,
  link?: string
) {
  await db.notification.create({ data: { studentId, title, body, link } });
}

/** notifies every active FULL subscriber of a grade */
export async function notifyGradeSubscribers(
  gradeId: string,
  title: string,
  body?: string,
  link?: string
) {
  const subs = await db.subscription.findMany({
    where: { gradeId, type: "FULL", expiresAt: { gt: new Date() }, paused: false },
    select: { studentId: true },
  });
  if (subs.length === 0) return;

  await db.notification.createMany({
    data: subs.map((s) => ({ studentId: s.studentId, title, body, link })),
  });
}
