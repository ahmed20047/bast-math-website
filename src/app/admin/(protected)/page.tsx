import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export default async function AdminHomePage() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekStart = new Date(now.getTime() - 7 * 86400000);

  const [pendingReceipts, studentsCount, activeSubs, gradesCount, monthReceipts, dailySignups, topLessons, onlineNow] =
    await Promise.all([
      db.receipt.count({ where: { status: "PENDING" } }),
      db.student.count(),
      db.subscription.count({ where: { expiresAt: { gt: now }, paused: false } }),
      db.grade.count(),
      // expected revenue: approved receipts this month (coupon-discounted)
      db.receipt.findMany({
        where: { status: "APPROVED", decidedAt: { gte: monthStart } },
        include: { package: true },
      }),
      // signups per day, last 7 days
      Promise.all(
        Array.from({ length: 7 }, (_, i) => {
          const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
          const dayEnd = new Date(dayStart.getTime() + 86400000);
          return db.student.count({ where: { createdAt: { gte: dayStart, lt: dayEnd } } });
        })
      ),
      db.lessonView.groupBy({ by: ["lessonId"], _count: { _all: true }, orderBy: { _count: { lessonId: "desc" } }, take: 5 }),
      // heartbeat within 90s = online right now
      db.student.count({ where: { lastSeenAt: { gte: new Date(now.getTime() - 90_000) } } }),
    ]);

  const coupons = await db.coupon.findMany();
  const monthRevenue = monthReceipts.reduce(
    (sum, r) =>
      sum +
      (r.couponCode
        ? Math.round(
            (r.package.pricePiastres * (100 - (coupons.find((c) => c.code === r.couponCode)?.discountPercent ?? 0))) / 100
          )
        : r.package.pricePiastres),
    0
  );

  const lessonIds = topLessons.map((t) => t.lessonId);
  const topLessonsData = lessonIds.length
    ? await db.lesson.findMany({ where: { id: { in: lessonIds } }, include: { grade: true } })
    : [];

  const maxSignups = Math.max(1, ...dailySignups);
  const dayNames = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

  const pendingSupport = await db.supportThread.count({ where: { status: "PENDING" } });

  const stats = [
    { label: "طلبات دفع مستنية", value: pendingReceipts, href: "/admin/receipts", hot: pendingReceipts > 0 },
    { label: "طلاب مسجلين", value: studentsCount, href: "/admin/students" },
    { label: "اشتراكات نشطة", value: activeSubs, href: "/admin/students" },
    { label: "صفوف", value: gradesCount, href: "/admin/grades" },
    { label: "🟢 أونلاين دلوقتي", value: onlineNow, href: "/admin/students" },
    { label: "💬 رسايل مستنية موافقة", value: pendingSupport, href: "/admin/support", hot: pendingSupport > 0 },
  ];

  return (
    <div>
      <h1 className="text-2xl font-black">لوحة الإدارة</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`animate-fade-up rounded-2xl border p-6 transition-colors ${
              stat.hot ? "border-amber-500/50 bg-amber-500/5" : "border-border bg-card"
            }`}
          >
            <p className="text-3xl font-black">{stat.value}</p>
            <p className="mt-1 text-sm text-muted">{stat.label}</p>
          </Link>
        ))}
      </div>

      {pendingReceipts > 0 && (
        <p className="mt-6 rounded-xl bg-amber-500/10 px-4 py-3 text-sm text-amber-600 dark:text-amber-400">
          ⏳ عندك {pendingReceipts} طلب دفع مستني مراجعتك —{" "}
          <Link href="/admin/receipts" className="font-bold underline">
            راجعهم الآن
          </Link>
        </p>
      )}

      {/* revenue + weekly chart */}
      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="animate-fade-up delay-1 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-black">💰 تحصيل الشهر الحالي</h2>
          <p className="mt-2 text-4xl font-black text-primary">{formatPrice(monthRevenue)}</p>
          <p className="mt-1 text-sm text-muted">
            من {monthReceipts.length} اشتراك مدفوع (بعد خصم الكوبونات)
          </p>
        </div>

        <div className="animate-fade-up delay-2 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-black">📈 تسجيلات آخر ٧ أيام</h2>
          <div className="mt-4 flex h-28 items-end justify-between gap-2">
            {dailySignups.map((count, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-bold text-primary">{count || ""}</span>
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-teal-500 to-emerald-400 transition-all"
                  style={{ height: `${Math.max(6, (count / maxSignups) * 80)}px` }}
                  title={`${count} تسجيل`}
                />
                <span className="text-[10px] text-muted">{dayNames[(new Date(now.getTime() - (6 - i) * 86400000)).getDay()]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* most watched */}
      <div className="animate-fade-up delay-3 mt-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-black">🔥 أكثر الدروس مشاهدة</h2>
        <div className="mt-4 flex flex-col gap-2">
          {topLessonsData.length === 0 && <p className="text-sm text-muted">لسه مفيش مشاهدين</p>}
          {topLessonsData.map((lesson, i) => {
            const views = topLessons.find((t) => t.lessonId === lesson.id)?._count._all ?? 0;
            return (
              <div key={lesson.id} className="flex items-center gap-3 text-sm">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 font-black text-primary">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate font-bold">{lesson.title}</span>
                <span className="shrink-0 text-muted">{lesson.grade.name}</span>
                <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                  {views} مشاهدة
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
