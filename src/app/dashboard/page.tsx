import Link from "next/link";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { formatDate, formatPrice, PACKAGE_LABELS } from "@/lib/format";
import { ReceiptStatusBadge } from "@/components/ReceiptStatusBadge";
import { Icon } from "@/components/Icon";
import { getPoints, getBadges } from "@/lib/points";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ uploaded?: string; free?: string }>;
}) {
  const student = await requireStudent();
  const { uploaded, free } = await searchParams;

  const [subscriptions, receipts, watchedCount, watchedByGrade, points, badges, allGrades, myCertificates] = await Promise.all([
    db.subscription.findMany({
      where: { studentId: student.id },
      include: { grade: { include: { _count: { select: { lessons: true } } } } },
      orderBy: { expiresAt: "desc" },
    }),
    db.receipt.findMany({
      where: { studentId: student.id },
      include: { package: { include: { grade: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.lessonView.count({ where: { studentId: student.id } }),
    db.lessonView.groupBy({
      by: ["lessonId"],
      where: { studentId: student.id },
      _count: true,
    }),
    getPoints(student.id),
    getBadges(student.id),
    db.grade.findMany({
      orderBy: { order: "asc" },
      include: {
        lessons: { select: { id: true } },
        packages: { where: { isActive: true }, orderBy: { pricePiastres: "asc" }, take: 1 },
      },
    }),
    db.certificate.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  // per-grade status for the "am I subscribed?" overview
  const now = new Date();
  const gradeStatus = new Map<
    string,
    { state: "active" | "paused" | "expired" | "none"; label: string }
  >();
  for (const grade of allGrades) {
    const subs = subscriptions.filter((s) => s.gradeId === grade.id);
    const full = subs.find((s) => s.type === "FULL");
    const reviews = subs.find((s) => s.type === "REVIEWS_ONLY");
    if (full && full.paused) {
      gradeStatus.set(grade.id, { state: "paused", label: "⏸️ موقوف من الإدارة" });
    } else if (full && full.expiresAt > now) {
      const left = Math.max(0, Math.ceil((full.expiresAt.getTime() - now.getTime()) / 86400000));
      gradeStatus.set(grade.id, { state: "active", label: `✅ مشترك — باقي ${left} يوم` });
    } else if (reviews && reviews.expiresAt > now) {
      gradeStatus.set(grade.id, { state: "active", label: "✅ مراجعات فقط" });
    } else if (subs.length > 0) {
      gradeStatus.set(grade.id, { state: "expired", label: "⚠️ كان مشترك — انتهى" });
    } else {
      gradeStatus.set(grade.id, { state: "none", label: "❌ مش مشترك" });
    }
  }

  // which grades has this student fully watched (certificate eligibility)
  const watchedLessonIds = new Set(watchedByGrade.map((v) => v.lessonId));
  const certificateReady = new Map<string, boolean>();
  for (const sub of subscriptions) {
    if (sub.type !== "FULL") continue;
    const lessonIds = await db.lesson.findMany({
      where: { gradeId: sub.gradeId },
      select: { id: true },
    });
    certificateReady.set(
      sub.grade.slug,
      lessonIds.length > 0 && lessonIds.every((l) => watchedLessonIds.has(l.id))
    );
  }

  const banned = student.bannedUntil !== null && student.bannedUntil > now;
  const isLifetime = banned && student.bannedUntil!.getFullYear() > 9000;

  return (
    <div className="mt-8 flex flex-col gap-10">
      {banned && (
        <p className="animate-pop rounded-xl bg-red-500/10 px-4 py-3 text-sm font-bold text-red-500">
          🚫 حسابك محظور {isLifetime ? "مدى الحياة" : `حتى ${formatDate(student.bannedUntil!)}`} — مش هتقدر تشاهد الدروس
        </p>
      )}

      {free && (
        <p className="animate-pop rounded-xl bg-green-500/10 px-4 py-3 text-sm font-bold text-green-600 dark:text-green-400">
          🎁 اتفعّل اشتراكك المجاني — بالتوفيق!
        </p>
      )}

      {uploaded && (
        <p className="animate-pop flex items-center gap-2 rounded-xl bg-green-500/10 px-4 py-3 text-sm font-bold text-green-600 dark:text-green-400">
          <Icon name="party" size={24} animated /> وصلنا طلبك — هيتفعل اشتراكك بعد مراجعة الإدارة
        </p>
      )}

      {/* quick stats */}
      <div className="flex flex-wrap gap-3">
        <div className="card animate-pop flex flex-1 items-center gap-3 p-5">
          <Icon name="eyes" size={36} animated />
          <div>
            <p className="text-2xl font-black text-primary">{watchedCount}</p>
            <p className="text-sm text-muted">درس شوفتيه</p>
          </div>
        </div>
        <Link
          href="/dashboard/settings"
          className="animate-pop delay-1 flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border bg-card p-5 font-bold transition-all hover:-translate-y-0.5 hover:border-primary"
        >
          <Icon name="gear" size={28} /> إعدادات الحساب
        </Link>
      </div>

      {/* my certificates — exam wins + admin-issued appreciation */}
      {myCertificates.length > 0 && (
        <section className="animate-fade-up rounded-2xl border border-primary/30 bg-primary/5 p-6">
          <h2 className="text-xl font-black">🎖️ شهاداتي</h2>
          <div className="mt-3 flex flex-col gap-2">
            {myCertificates.map((cert) => (
              <Link
                key={cert.id}
                href={`/verify/${cert.verifyCode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm transition-transform hover:scale-[1.01]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="text-xl">{cert.type === "EXAM" ? "🏆" : "🎖️"}</span>
                  <b className="truncate">{cert.title}</b>
                  <span className="truncate text-muted">— {cert.body}</span>
                </span>
                <span className="shrink-0 text-xs font-bold text-primary">شوفها وشاركها ←</span>
              </Link>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            كل شهادة ليها رابط رسمي — شاركها مع صحابك وأهلك 📱
          </p>
        </section>
      )}

      {/* points & badges */}
      <section className="animate-fade-up rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-black">
            🎖️ نقطي وأوسمتي
            <span className="rounded-full bg-primary px-4 py-1 text-lg font-black text-primary-foreground">
              {points.toLocaleString("ar-EG")}
            </span>
          </h2>
          <Link href="/leaderboard" className="text-sm font-bold text-primary hover:underline">
            شوف مكانك في المتصدّرين ←
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {badges.map((badge) => (
            <span
              key={badge.name}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-all ${
                badge.earned
                  ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                  : "bg-muted/5 text-muted opacity-40 grayscale"
              }`}
              title={badge.earned ? "مكتسبة!" : "لسه — كمّل تحصل عليها"}
            >
              {badge.emoji} {badge.name} {badge.earned ? "✓" : ""}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          تكسب نقط من: مشاهدة درس جديد (+٢) • حل اختبار (+١٠) • أول من يحل اختبار (+٥)
        </p>
      </section>

      {/* grades overview: subscribed or not */}
      <section>
        <h2 className="mb-4 text-xl font-black">اشتراكاتي في الصفوف</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {allGrades.map((grade, i) => {
            const status = gradeStatus.get(grade.id)!;
            const cheapest = grade.packages[0];
            return (
              <div
                key={grade.id}
                className={`animate-fade-up delay-${(i % 6) + 1} rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  status.state === "active"
                    ? "border-green-500/40"
                    : status.state === "paused"
                      ? "border-amber-500/40"
                      : status.state === "expired"
                        ? "border-orange-500/40"
                        : "border-border"
                }`}
              >
                <h3 className="font-bold">{grade.name}</h3>
                <p
                  className={`mt-1 text-sm font-bold ${
                    status.state === "active"
                      ? "text-green-500"
                      : status.state === "paused"
                        ? "text-amber-500"
                        : status.state === "expired"
                          ? "text-orange-500"
                          : "text-muted"
                  }`}
                >
                  {status.label}
                </p>

                {status.state === "none" || status.state === "expired" ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/grades/${grade.slug}/subscribe`}
                      className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
                    >
                      اشترك الآن
                    </Link>
                    {cheapest && (
                      <span className="text-xs text-muted">
                        يبدأ من {formatPrice(cheapest.pricePiastres)}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 flex gap-2">
                    <Link
                      href={`/grades/${grade.slug}`}
                      className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-bold text-primary transition-transform hover:scale-105 active:scale-95"
                    >
                      افتح الدروس
                    </Link>
                    <Link
                      href={`/grades/${grade.slug}/subscribe`}
                      className="rounded-xl px-4 py-2 text-xs font-bold text-muted transition-colors hover:text-primary"
                    >
                      مدّد ⚡
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* subscriptions */}
      <section>
        <h2 className="mb-4 text-xl font-black">تفاصيل اشتراكاتي</h2>
        {subscriptions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            <p>مفيش اشتراكات لسه</p>
            <Link href="/" className="mt-2 inline-block font-bold text-primary">
              اختار صفك واشترك ←
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {subscriptions.map((sub) => {
              const active = sub.expiresAt > now && !sub.paused;
              const left = Math.max(0, Math.ceil((sub.expiresAt.getTime() - now.getTime()) / 86400000));
              return (
                <div key={sub.id} className="rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{sub.grade.name}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        sub.paused
                          ? "bg-amber-500/10 text-amber-500"
                          : active
                            ? "bg-green-500/10 text-green-500"
                            : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {sub.paused ? "⏸️ موقوف" : active ? `نشط — باقي ${left} يوم` : "منتهي"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {sub.type === "FULL" ? "كل الدروس" : "مراجعات فقط"} — ساري حتى{" "}
                    {formatDate(sub.expiresAt)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/grades/${sub.grade.slug}`}
                      className="text-sm font-bold text-primary"
                    >
                      افتح الدروس ←
                    </Link>
                    {certificateReady.get(sub.grade.slug) && (
                      <Link
                        href={`/certificate/${sub.grade.slug}`}
                        className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-500 transition-transform hover:scale-105"
                      >
                        🏆 شهادتك جاهزة!
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* receipts */}
      <section>
        <h2 className="mb-4 text-xl font-black">طلباتي</h2>
        {receipts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            مفيش طلبات لسه
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {receipts.map((receipt) => (
              <div
                key={receipt.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5"
              >
                <div>
                  <p className="font-bold">
                    {receipt.package.grade.name} — {PACKAGE_LABELS[receipt.package.type]}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    {formatPrice(receipt.package.pricePiastres)} •{" "}
                    {formatDate(receipt.createdAt)}
                  </p>
                  {receipt.status === "REJECTED" && receipt.adminNote && (
                    <p className="mt-1 text-sm text-red-500">سبب الرفض: {receipt.adminNote}</p>
                  )}
                </div>
                <ReceiptStatusBadge status={receipt.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
