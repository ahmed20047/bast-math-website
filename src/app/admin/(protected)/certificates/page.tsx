import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { Avatar } from "@/components/Avatar";
import { SubmitButton } from "@/components/SubmitButton";
import { issueCertificateAction } from "./actions";

export default async function AdminCertificatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const { q } = await searchParams;
  const query = q?.trim();

  const [students, recent] = await Promise.all([
    db.student.findMany({
      where: query
        ? { OR: [{ name: { contains: query } }, { phone: { contains: query } }] }
        : {},
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { _count: { select: { certificates: true } } },
    }),
    db.certificate.findMany({
      include: { student: true },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  const inputClass =
    "w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary";

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">الشهادات 🎖️</h1>
      <p className="mt-2 text-sm text-muted">
        اديل أي طالب شهادة تقدير باسم المنصة — بتوصله فورًا مع إشعار، ويقدر يشاركها
        لحد عايزه برابط تحقق رسمي. وامتحانات الشامل بتصدر الشهادات لوحدها كمان.
      </p>

      {/* issue form */}
      <div className="card mt-6 rounded-2xl p-5">
        <h2 className="font-black">🎖️ اديل شهادة تقدير</h2>
        <form className="mt-4 flex flex-col gap-3" action="/admin/certificates">
          <input
            name="q"
            defaultValue={query}
            placeholder="دوّر على الطالب بالاسم أو الموبايل…"
            className={inputClass}
          />
          <SubmitButton className="self-start">بحث</SubmitButton>
        </form>

        {query && (
          <div className="mt-4 flex flex-col gap-2">
            {students.map((s) => (
              <form
                key={s.id}
                action={issueCertificateAction}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-3"
              >
                <input type="hidden" name="studentId" value={s.id} />
                <Avatar studentId={s.id} avatarPath={s.avatarPath} name={s.name} size={28} />
                <div className="min-w-0 flex-1">
                  <b className="truncate">{s.name}</b>
                  <p dir="ltr" className="text-xs text-muted">{s.phone}</p>
                </div>
                <input
                  name="reason"
                  required
                  maxLength={200}
                  placeholder="السبب: أول مركز في المسابقة / التزامه…"
                  className="min-w-[12rem] flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <SubmitButton>🎖️ اديل شهادة</SubmitButton>
              </form>
            ))}
            {students.length === 0 && (
              <p className="text-center text-sm text-muted">مفيش نتائج</p>
            )}
          </div>
        )}
      </div>

      {/* recent certificates */}
      <h2 className="mt-8 text-sm font-black text-muted">آخر الشهادات الصادرة</h2>
      <div className="mt-3 flex flex-col gap-2">
        {recent.map((c) => (
          <a
            key={c.id}
            href={`/verify/${c.verifyCode}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm transition-colors hover:border-primary/40"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span>{c.type === "EXAM" ? "🏆" : c.type === "APPRECIATION" ? "🎖️" : "🎓"}</span>
              <b className="truncate">{c.student.name}</b>
              <span className="truncate text-muted">— {c.body}</span>
            </div>
            <span className="shrink-0 text-xs text-muted">{formatDate(c.createdAt)}</span>
          </a>
        ))}
        {recent.length === 0 && (
          <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted">
            لسه مفيش شهادات — ابدأ من فوق 🎖️
          </p>
        )}
      </div>
    </div>
  );
}
