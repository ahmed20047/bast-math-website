import { db } from "./db";
import { Student } from "@prisma/client";

type LessonAccess = {
  canWatch: boolean;
  /** which active subscription unlocks it, if any */
  reason: "preview" | "full" | "reviews" | null;
};

/**
 * The single rule for whether a student may watch a lesson.
 * Preview lessons are public; FULL unlocks everything in the grade;
 * REVIEWS_ONLY unlocks only lessons flagged as مراجعة.
 */
export async function canWatch(
  student: Student | null,
  lesson: { id: string; gradeId: string; isPreview: boolean; isReview: boolean }
): Promise<LessonAccess> {
  if (lesson.isPreview) return { canWatch: true, reason: "preview" };
  if (!student) return { canWatch: false, reason: null };
  // banned students can only see previews
  if (student.bannedUntil && student.bannedUntil > new Date()) {
    return { canWatch: false, reason: null };
  }

  const subs = await db.subscription.findMany({
    where: {
      studentId: student.id,
      gradeId: lesson.gradeId,
      expiresAt: { gt: new Date() },
      paused: false,
    },
  });

  if (subs.some((s) => s.type === "FULL")) return { canWatch: true, reason: "full" };
  if (subs.some((s) => s.type === "REVIEWS_ONLY") && lesson.isReview) {
    return { canWatch: true, reason: "reviews" };
  }
  return { canWatch: false, reason: null };
}

/**
 * Approve-side logic: create or extend the subscription a package buys.
 * Expired subscriptions restart from now; active ones extend.
 */
export async function applySubscription(studentId: string, packageId: string) {
  const pkg = await db.package.findUniqueOrThrow({ where: { id: packageId } });
  const type = pkg.type === "REVIEWS_ONLY" ? "REVIEWS_ONLY" : "FULL";
  const now = new Date();

  const existing = await db.subscription.findUnique({
    where: { studentId_gradeId_type: { studentId, gradeId: pkg.gradeId, type } },
  });

  const base =
    existing && existing.expiresAt > now ? existing.expiresAt : now;
  const expiresAt = new Date(base.getTime() + pkg.durationDays * 24 * 60 * 60 * 1000);

  await db.subscription.upsert({
    where: { studentId_gradeId_type: { studentId, gradeId: pkg.gradeId, type } },
    update: { expiresAt },
    create: { studentId, gradeId: pkg.gradeId, type, expiresAt },
  });
}

/** grants the referrer free FULL days on the referred student's grade */
export async function rewardReferral(studentId: string, packageId: string) {
  const { getReferralDays } = await import("./settings");
  const REFERRAL_REWARD_DAYS = await getReferralDays();

  const student = await db.student.findUnique({
    where: { id: studentId },
    include: { _count: { select: { receipts: { where: { status: "APPROVED" } } } } },
  });
  // only the referred student's FIRST approval pays out
  if (!student?.referredById || student._count.receipts !== 1) return;

  const pkg = await db.package.findUniqueOrThrow({ where: { id: packageId } });
  const now = new Date();
  const existing = await db.subscription.findUnique({
    where: { studentId_gradeId_type: { studentId: student.referredById, gradeId: pkg.gradeId, type: "FULL" } },
  });
  const base = existing && existing.expiresAt > now ? existing.expiresAt : now;

  await db.subscription.upsert({
    where: { studentId_gradeId_type: { studentId: student.referredById, gradeId: pkg.gradeId, type: "FULL" } },
    update: { expiresAt: new Date(base.getTime() + REFERRAL_REWARD_DAYS * 86400000) },
    create: {
      studentId: student.referredById,
      gradeId: pkg.gradeId,
      type: "FULL",
      expiresAt: new Date(now.getTime() + REFERRAL_REWARD_DAYS * 86400000),
    },
  });
}
