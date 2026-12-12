import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, PACKAGE_LABELS, lastSeenLabel } from "@/lib/format";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import {
  banStudentAction,
  toggleSubscriptionPauseAction,
  adminSetPasswordAction,
  setSubscriptionDurationAction,
  unlockStudentAction,
} from "./actions";

const BAN_LABELS: Record<string, string> = {
  day: "يوم واحد",
  week: "أسبوع",
  month: "شهر",
  lifetime: "مدى الحياة 🚫",
};

function daysLeft(expiresAt: Date) {
  return Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / 86400000));
}

/** "75 days left" → { months: 2, days: 15 } (30-day months) */
function splitRemaining(expiresAt: Date) {
  const total = daysLeft(expiresAt);
  return { months: Math.floor(total / 30), days: total % 30, total };
}

function remainingLabel(expiresAt: Date) {
  const { months, days, total } = splitRemaining(expiresAt);
  if (total === 0) return "انتهى اليوم";
  if (months === 0) return `${days} يوم`;
  if (days === 0) return `${months} ${months === 1 ? "شهر" : "شهر"}`;
  return `${months} شهر و ${days} يوم`;
}

function isLifetime(bannedUntil: Date | null) {
  return bannedUntil !== null && bannedUntil.getFullYear() > 9000;
}

function lockMinutes(lockedUntil: Date | null) {
  if (!lockedUntil || lockedUntil <= new Date()) return 0;
  return Math.ceil((lockedUntil.getTime() - Date.now()) / 60000);
}

export default async function AdminStudentsPage() {
  await requireAdmin();
  const students = await db.student.findMany({
    include: {
      subscriptions: { include: { grade: true }, orderBy: { expiresAt: "desc" } },
      _count: { select: { lessonViews: true } },
    },
    // online students float to the top — that's who you want to see first
    orderBy: [{ lastSeenAt: "desc" }, { createdAt: "desc" }],
  });

  const now = new Date();
  // "online" = heartbeat within the last 90s (client pings every 30s)
  const isOnline = (s: (typeof students)[number]) =>
    !!s.lastSeenAt && now.getTime() - s.lastSeenAt.getTime() < 90_000;
  const onlineCount = students.filter(isOnline).length;

  // resolve "what is each online student viewing right now?" — only for the
  // online ones, so a big roster costs nothing extra
  const onlineIds = students.filter(isOnline).map((s) => s.id);
  const lessonsForWatched = onlineIds.length
    ? await db.lesson.findMany({
        include: { grade: true },
      })
    : [];
  const lessonById = new Map(lessonsForWatched.map((l) => [l.id, l]));
  const gradeBySlug = new Map(
    (await db.grade.findMany()).map((g) => [g.slug, g.name])
  );

  const activityLabel = (path: string | null): string => {
    if (!path) return "متصفح المنصة";
    const watch = /^\/watch\/([^/]+)$/.exec(path);
    if (watch) {
      const l = lessonById.get(watch[1]);
      return l ? `🎬 بيشاهد: ${l.title} — ${l.grade.name}` : "🎬 بيشاهد درس";
    }
    const quiz = /^\/quiz\/([^/]+)$/.exec(path);
    if (quiz) {
      const l = lessonById.get(quiz[1]);
      return l ? `📝 بيحل امتحان: ${l.title} — ${l.grade.name}` : "📝 بيحل امتحان";
    }
    const subscribe = /^\/grades\/([^/]+)\/subscribe$/.exec(path);
    if (subscribe) {
      const g = gradeBySlug.get(subscribe[1]);
      return g ? `💳 في صفحة اشتراك: ${g}` : "💳 في صفحة الاشتراك";
    }
    const grade = /^\/grades\/([^/]+)$/.exec(path);
    if (grade) {
      const g = gradeBySlug.get(grade[1]);
      if (g) return `📚 في صفحة: ${g}`;
    }
    const statics: Record<string, string> = {
      "/": "🏠 في الصفحة الرئيسية",
      "/dashboard": "📊 في لوحته",
      "/dashboard/settings": "⚙️ في إعدادات حسابه",
      "/notifications": "🔔 بيشوف الإشعارات",
      "/leaderboard": "🏆 بيشوف المتصدّرين",
      "/login": "🔑 صفحة الدخول",
      "/signup": "✍️ بيعمل حساب جديد",
      "/contact": "💬 في صفحة التواصل",
      "/about": "👨‍🏫 بيشوف صفحة المدرس",
    };
    return statics[path] ?? "متصفح المنصة";
  };

  return (
    <div>
      <h1 className="text-2xl font-black">
        الطلاب ({students.length.toLocaleString("ar-EG")})
        <span className="mr-3 inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-3 py-1 align-middle text-sm font-bold text-green-600 dark:text-green-400">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
          </span>
          {onlineCount.toLocaleString("ar-EG")} أونلاين دلوقتي
        </span>
      </h1>

      <div className="mt-3">
        <a
          href="/api/admin/students/export"
          className="inline-block rounded-xl bg-primary/10 px-4 py-2 text-sm font-bold text-primary transition-transform hover:scale-105 active:scale-95"
        >
          ⬇️ تصدير كل الطلاب (Excel)
        </a>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        {students.map((student) => {
          const banned = student.bannedUntil !== null && student.bannedUntil > now;
          const locked = lockMinutes(student.lockedUntil);
          const online = isOnline(student);
          return (
            <div key={student.id} className={`animate-fade-up rounded-2xl border bg-card p-5 ${banned ? "border-red-500/40" : "border-border"}`}>
              {/* identity row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar
                      studentId={student.id}
                      avatarPath={student.avatarPath}
                      name={student.name}
                      size={32}
                    />
                    <span
                      title={online ? "أونلاين دلوقتي" : `آخر ظهور: ${lastSeenLabel(student.lastSeenAt)}`}
                      className={`absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full border-2 border-card ${online ? "bg-green-500" : "bg-muted"}`}
                    />
                  </div>
                  <div>
                    <p className="font-black">
                      {student.name}
                      {online && (
                        <span className="mr-2 rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-bold text-green-600 dark:text-green-400">
                          ● أونلاين
                        </span>
                      )}
                      {banned && (
                        <span className="mr-2 rounded-full bg-red-500/10 px-2.5 py-0.5 text-xs font-bold text-red-500">
                          🚫 محظور {isLifetime(student.bannedUntil) ? "مدى الحياة" : `حتى ${formatDate(student.bannedUntil!)}`}
                        </span>
                      )}
                      {locked > 0 && (
                        <span className="mr-2 rounded-full bg-orange-500/10 px-2.5 py-0.5 text-xs font-bold text-orange-500">
                          🔒 مقفول دخول — {locked} دقيقة
                        </span>
                      )}
                    </p>
                    <p dir="ltr" className="text-sm text-muted">{student.phone}</p>
                    <p className="text-xs text-muted">
                      {online
                        ? activityLabel(student.currentPath)
                        : `🕓 آخر ظهور: ${lastSeenLabel(student.lastSeenAt)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    👁️ شاف {student._count.lessonViews} درس
                  </span>
                  <p className="text-xs text-muted">مسجل {formatDate(student.createdAt)}</p>
                </div>
              </div>

              {/* subscriptions */}
              {student.subscriptions.length > 0 && (
                <div className="mt-3 flex flex-col gap-2">
                  {student.subscriptions.map((sub) => {
                    const active = sub.expiresAt > now && !sub.paused;
                    return (
                      <div
                        key={sub.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2"
                      >
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            sub.paused
                              ? "bg-amber-500/10 text-amber-500"
                              : active
                                ? "bg-green-500/10 text-green-500"
                                : "bg-red-500/10 text-red-500"
                          }`}
                        >
                          {sub.grade.name} • {sub.type === "FULL" ? "كامل" : PACKAGE_LABELS.REVIEWS_ONLY} •{" "}
                          {sub.paused
                            ? "⏸️ موقوف"
                            : active
                              ? `نشط — باقي ${remainingLabel(sub.expiresAt)}`
                              : `انتهى ${formatDate(sub.expiresAt)}`}
                        </span>

                        <div className="flex flex-wrap items-center gap-2">
                          {/* pause / resume */}
                          <form
                            action={async () => {
                              "use server";
                              await toggleSubscriptionPauseAction(sub.id);
                            }}
                          >
                            <button className="rounded-lg bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500">
                              {sub.paused ? "▶ تشغيل" : "⏸️ إيقاف"}
                            </button>
                          </form>

                          {/* edit remaining duration: months + days → apply */}
                          {(() => {
                            const rem = splitRemaining(sub.expiresAt);
                            return (
                              <form action={setSubscriptionDurationAction} className="flex items-center gap-1.5">
                                <input type="hidden" name="subscriptionId" value={sub.id} />
                                <input
                                  name="months"
                                  type="number"
                                  min={0}
                                  defaultValue={rem.months}
                                  className="admin-input-sm w-14"
                                  aria-label="الشهور"
                                />
                                <span className="text-xs text-muted">شهر</span>
                                <input
                                  name="days"
                                  type="number"
                                  min={0}
                                  max={29}
                                  defaultValue={rem.days}
                                  className="admin-input-sm w-14"
                                  aria-label="الأيام"
                                />
                                <span className="text-xs text-muted">يوم</span>
                                <button className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary">
                                  تطبيق
                                </button>
                              </form>
                            );
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* admin tools */}
              <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4">
                {/* ban */}
                <form action={banStudentAction} className="flex items-end gap-2 text-sm">
                  <input type="hidden" name="studentId" value={student.id} />
                  <label className="flex flex-col gap-1">
                    حظر / رفع الحظر
                    <select name="choice" className="admin-input-sm" defaultValue="unban">
                      <option value="unban">رفع الحظر</option>
                      <option value="day">حظر يوم</option>
                      <option value="week">حظر أسبوع</option>
                      <option value="month">حظر شهر</option>
                      <option value="lifetime">حظر مدى الحياة</option>
                    </select>
                  </label>
                  <button className="rounded-xl bg-red-500/10 px-4 py-2 text-xs font-bold text-red-500">
                    تطبيق
                  </button>
                </form>

                {locked > 0 && (
                  <form
                    action={async () => {
                      "use server";
                      await unlockStudentAction(student.id);
                    }}
                  >
                    <button className="rounded-xl bg-orange-500/10 px-4 py-2 text-xs font-bold text-orange-500">
                      🔓 فتح قفل الدخول
                    </button>
                  </form>
                )}

                {/* password reset */}
                <form action={adminSetPasswordAction} className="flex items-end gap-2 text-sm">
                  <input type="hidden" name="studentId" value={student.id} />
                  <label className="flex flex-col gap-1">
                    كلمة سر جديدة للطالب
                    <input
                      name="newPassword"
                      type="text"
                      minLength={6}
                      required
                      placeholder="6 حروف على الأقل"
                      className="admin-input-sm"
                    />
                  </label>
                  <button className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-bold text-primary">
                    تغيير
                  </button>
                </form>
              </div>
            </div>
          );
        })}
        {students.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            مفيش طلاب مسجلين لسه
          </p>
        )}
      </div>

      <style>{`.admin-input-sm { border-radius: 0.75rem; border: 1px solid var(--border); background: var(--background); padding: 0.4rem 0.6rem; font-size: 0.8rem; outline: none; } .admin-input-sm:focus { border-color: var(--primary); }`}</style>
    </div>
  );
}
