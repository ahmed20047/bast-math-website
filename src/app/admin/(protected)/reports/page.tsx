import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { db } from "@/lib/db";
import { getPoints } from "@/lib/points";
import { formatDate } from "@/lib/format";

// live reports — always render at request time

const DAY = 86400000;

function buildReport(name: string, stats: {
  lessonsThisWeek: number;
  quizAvg: number | null;
  points: number;
  daysLeft: number | null;
}) {
  const lines = [
    `📊 التقرير الأسبوعي لـ ${name} — منصة بَسْط`,
    "",
    `📚 الدروس اللي شافها الأسبوع ده: ${stats.lessonsThisWeek}`,
  ];
  if (stats.quizAvg !== null) {
    lines.push(`📝 متوسط درجات الاختبارات: ${stats.quizAvg}٪`);
  }
  lines.push(`🎖️ نقاط التحصيل: ${stats.points}`);
  if (stats.daysLeft !== null) {
    lines.push(
      stats.daysLeft <= 5
        ? `⏳ تنبيه: اشتراكه هيخلص خلال ${stats.daysLeft} يوم — جدّد عشان ميتقطعش`
        : `✅ اشتراكه ساري لمدة ${stats.daysLeft} يوم`
    );
  }
  return lines.join("\n");
}

export default async function AdminReportsPage() {
  await requireAdmin();
  const weekStart = new Date(Date.now() - 7 * DAY);
  const now = new Date();

  const students = await db.student.findMany({
    include: {
      subscriptions: { include: { grade: true } },
      lessonViews: { where: { lastWatchedAt: { gte: weekStart } } },
      quizAttempts: true,
      _count: { select: { lessonViews: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const cards = await Promise.all(
    students.map(async (student) => {
      const [points, weekQuizAttempts] = await Promise.all([
        getPoints(student.id),
        db.quizAttempt.findMany({
          where: { studentId: student.id, createdAt: { gte: weekStart } },
        }),
      ]);

      const lessonsThisWeek = student.lessonViews.length;
      const quizAvg =
        weekQuizAttempts.length > 0
          ? Math.round(
              (weekQuizAttempts.reduce(
                (sum, a) => sum + (a.score / Math.max(1, a.maxScore)) * 100,
                0
              ) /
                weekQuizAttempts.length)
            )
          : null;

      const activeSub = student.subscriptions
        .filter((s) => s.expiresAt > now)
        .sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime())[0];
      const daysLeft = activeSub
        ? Math.max(0, Math.ceil((activeSub.expiresAt.getTime() - now.getTime()) / DAY))
        : null;

      const report = buildReport(student.name, {
        lessonsThisWeek,
        quizAvg,
        points,
        daysLeft,
      });
      const waLink = `https://wa.me/${student.phone.replace(/\D/g, "")}?text=${encodeURIComponent(report)}`;

      return { student, report, waLink, lessonsThisWeek, quizAvg, daysLeft, points };
    })
  );

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">تقارير الأهالي الأسبوعية 👨‍👩‍👦</h1>
      <p className="mt-2 text-sm text-muted">
        تقرير جاهز لكل طالب — اضغط "ابعت واتساب" وهيفتح المحادثة والتقرير مكتوب جاهز للإرسال
      </p>

      <div className="mt-6 flex flex-col gap-4">
        {cards.map(({ student, report, waLink, lessonsThisWeek, quizAvg, daysLeft, points }) => (
          <div key={student.id} className="card rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-black">{student.name}</p>
                <p dir="ltr" className="text-xs text-muted">{student.phone}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                  📚 {lessonsThisWeek} درس الأسبوع ده
                </span>
                {quizAvg !== null && (
                  <span className="rounded-full bg-amber-500/10 px-3 py-1 text-amber-500">
                    📝 {quizAvg}٪ اختبارات
                  </span>
                )}
                <span className="rounded-full bg-violet-500/10 px-3 py-1 text-violet-500">
                  🎖️ {points} نقطة
                </span>
                {daysLeft !== null && daysLeft <= 5 && (
                  <span className="rounded-full bg-red-500/10 px-3 py-1 text-red-500">
                    ⏳ {daysLeft} يوم وينتهي
                  </span>
                )}
              </div>
            </div>

            <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-muted/10 px-4 py-3 text-xs leading-relaxed text-muted">
              {report}
            </pre>

            <div className="mt-3 flex flex-wrap gap-2">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-green-500 px-4 py-2 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
              >
                📤 ابعت واتساب لولي الأمر
              </a>
              <Link
                href={`/admin/students`}
                className="rounded-xl bg-primary/10 px-4 py-2 text-sm font-bold text-primary"
              >
                ملف الطالب
              </Link>
            </div>
          </div>
        ))}
        {cards.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            مفيش طلاب لسه
          </p>
        )}
      </div>
    </div>
  );
}
