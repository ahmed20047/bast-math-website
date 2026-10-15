import Link from "next/link";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { getReferralDays } from "@/lib/settings";
import { removeAvatarAction } from "./actions";
import { AvatarForm, ProfileForm, PasswordForm } from "./SettingsForms";
import { ReferralCard } from "./ReferralCard";

function daysLeft(expiresAt: Date) {
  return Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / 86400000));
}

export default async function SettingsPage() {
  const student = await requireStudent();

  const subscriptions = await db.subscription.findMany({
    where: { studentId: student.id, expiresAt: { gt: new Date() } },
    include: { grade: true },
    orderBy: { expiresAt: "desc" },
  });

  const banned = student.bannedUntil !== null && student.bannedUntil > new Date();
  const isLifetime = banned && student.bannedUntil!.getFullYear() > 9000;

  return (
    <div className="mt-8">
      <Link href="/dashboard" className="text-sm text-muted transition-colors hover:text-primary">
        → رجوع للوحة
      </Link>
      <h1 className="animate-fade-up mt-3 text-3xl font-black">إعدادات الحساب ⚙️</h1>

      {banned && (
        <p className="animate-pop mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm font-bold text-red-500">
          🚫 حسابك محظور {isLifetime ? "مدى الحياة" : `حتى ${formatDate(student.bannedUntil!)}`} — كلم الإدارة لو عندك اعتراض
        </p>
      )}

      {/* profile card */}
      <div className="animate-fade-up delay-1 mt-6 flex items-center gap-4 rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md">
        <Avatar studentId={student.id} avatarPath={student.avatarPath} name={student.name} size={64} />
        <div>
          <p className="text-lg font-black">{student.name}</p>
          <p dir="ltr" className="text-sm text-muted">{student.phone}</p>
        </div>
      </div>

      {/* subscriptions with remaining days */}
      {subscriptions.length > 0 && (
        <section className="animate-fade-up delay-2 mt-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black">
            اشتراكاتي النشطة <Icon name="rocket" size={24} animated />
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {subscriptions.map((sub) => {
              const total = Math.max(
                1,
                Math.ceil((sub.expiresAt.getTime() - sub.createdAt.getTime()) / 86400000)
              );
              const left = daysLeft(sub.expiresAt);
              const pct = sub.paused ? 0 : Math.min(100, Math.round((left / total) * 100));
              return (
                <div
                  key={sub.id}
                  className={`rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    sub.paused ? "border-amber-500/40" : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{sub.grade.name}</h3>
                    {sub.paused ? (
                      <span className="rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-500">
                        ⏸️ موقوف من الإدارة
                      </span>
                    ) : (
                      <span className="rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-bold text-green-500">
                        نشط
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {sub.type === "FULL" ? "كل الدروس" : "مراجعات فقط"} — ساري حتى {formatDate(sub.expiresAt)}
                  </p>

                  {/* remaining days + progress bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className={left <= 7 ? "text-amber-500" : "text-primary"}>
                        {sub.paused ? "موقوف مؤقتاً" : `باقي ${left} يوم`}
                      </span>
                      <span className="text-muted">{pct}%</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-border">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-500 transition-all ${
                          left <= 7 ? "from-amber-400 to-orange-500" : ""
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <Link
                    href={`/grades/${sub.grade.slug}/subscribe`}
                    className="mt-4 inline-block rounded-xl bg-primary/10 px-4 py-2 text-sm font-bold text-primary transition-transform hover:scale-105 active:scale-95"
                  >
                    ⚡ مدّد اشتراكك
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* account forms */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ReferralCard code={student.referralCode} days={await getReferralDays()} />
        <div className="animate-fade-up delay-3 rounded-2xl border border-border bg-card p-6">
          <AvatarForm key={student.avatarPath ?? "none"} />
          {student.avatarPath && (
            <form action={removeAvatarAction} className="mt-3">
              <button className="text-sm text-red-500 hover:underline">حذف الصورة</button>
            </form>
          )}
        </div>
        <div className="animate-fade-up delay-4 rounded-2xl border border-border bg-card p-6">
          <ProfileForm currentName={student.name} />
        </div>
        <div className="animate-fade-up delay-5 rounded-2xl border border-border bg-card p-6">
          <PasswordForm />
        </div>
      </div>
    </div>
  );
}
