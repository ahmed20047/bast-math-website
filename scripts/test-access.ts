// smoke test for the business core — run: npx tsx scripts/test-access.ts
import { db } from "../src/lib/db";
import { canWatch, applySubscription } from "../src/lib/access";
import { parseYouTubeId } from "../src/lib/youtube";

let failures = 0;
function check(name: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : ` — got ${JSON.stringify(actual)}, want ${JSON.stringify(expected)}`}`);
}

async function main() {
  const grade = await db.grade.findUniqueOrThrow({ where: { slug: "grade-1-prep" }, include: { lessons: true, packages: true } });
  const regular = grade.lessons.find((l) => !l.isReview && !l.isPreview)!;
  const review = grade.lessons.find((l) => l.isReview)!;
  const preview = grade.lessons.find((l) => l.isPreview)!;
  const monthly = grade.packages.find((p) => p.type === "MONTHLY")!;
  const reviewsPkg = grade.packages.find((p) => p.type === "REVIEWS_ONLY")!;

  const student = await db.student.create({
    data: { name: "اختبار آلي", phone: "01999999999", passwordHash: "x", referralCode: "B" + Date.now().toString(36).toUpperCase() },
  });

  // 1. no subscription
  check("no sub: regular locked", (await canWatch(student, regular)).canWatch, false);
  check("no sub: review locked", (await canWatch(student, review)).canWatch, false);
  check("preview always open", (await canWatch(student, preview)).canWatch, true);

  // 2. approve monthly → full access
  await applySubscription(student.id, monthly.id);
  check("monthly: regular open", (await canWatch(student, regular)).canWatch, true);
  check("monthly: review open", (await canWatch(student, review)).canWatch, true);

  // 3. expiry +30 days
  let sub = await db.subscription.findUniqueOrThrow({
    where: { studentId_gradeId_type: { studentId: student.id, gradeId: grade.id, type: "FULL" } },
  });
  const days = (sub.expiresAt.getTime() - Date.now()) / 86400000;
  check("expiry ~30 days", Math.round(days), 30);

  // 4. approve again → extends, not resets
  await new Promise((r) => setTimeout(r, 1200));
  await applySubscription(student.id, monthly.id);
  sub = await db.subscription.findUniqueOrThrow({
    where: { studentId_gradeId_type: { studentId: student.id, gradeId: grade.id, type: "FULL" } },
  });
  const days2 = (sub.expiresAt.getTime() - Date.now()) / 86400000;
  check("extension ≈60 days", Math.round(days2 / 10) * 10, 60);

  // 5. reviews-only on another grade unlocks only reviews
  const g1 = await db.grade.findUniqueOrThrow({ where: { slug: "grade-1-primary" }, include: { lessons: true, packages: true } });
  const g1Review = g1.lessons.find((l) => l.isReview)!;
  const g1Regular = g1.lessons.find((l) => !l.isReview && !l.isPreview)!;
  await applySubscription(student.id, g1.packages.find((p) => p.type === "REVIEWS_ONLY")!.id);
  check("reviews-only: review open", (await canWatch(student, g1Review)).canWatch, true);
  check("reviews-only: regular locked", (await canWatch(student, g1Regular)).canWatch, false);

  // 6. expired subscription locks again
  await db.subscription.update({
    where: { studentId_gradeId_type: { studentId: student.id, gradeId: grade.id, type: "FULL" } },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  check("expired: regular locked again", (await canWatch(student, regular)).canWatch, false);

  // 7. youtube parser
  check("parse watch URL", parseYouTubeId("https://www.youtube.com/watch?v=WUvTyaaNkzM"), "WUvTyaaNkzM");
  check("parse short URL", parseYouTubeId("https://youtu.be/WUvTyaaNkzM"), "WUvTyaaNkzM");
  check("parse bare ID", parseYouTubeId("WUvTyaaNkzM"), "WUvTyaaNkzM");
  check("reject garbage", parseYouTubeId("hello"), null);

  // cleanup
  await db.student.delete({ where: { id: student.id } });
  console.log(failures === 0 ? "\nALL PASSED ✅" : `\n${failures} FAILURES ❌`);
  process.exit(failures === 0 ? 0 : 1);
}

main().finally(() => db.$disconnect());
