import { Role } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { setStudentRoleAction } from "./actions";

const ROLE_LABELS: Record<Role, string> = {
  STUDENT: "طالب",
  MODERATOR: "مشرف",
  ADMIN: "أدمن",
};

const ROLE_BADGES: Record<Role, string> = {
  STUDENT: "bg-border text-muted",
  MODERATOR: "bg-primary/10 text-primary",
  ADMIN: "bg-primary text-primary-foreground",
};

export default async function AdminStaffPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const me = await requireAdmin();
  const { q } = await searchParams;

  const query = q?.trim();
  const where = query
    ? {
        OR: [
          { name: { contains: query } },
          { phone: { contains: query } },
        ],
      }
    : {};

  // staff first, then newest signups — the people you promote are usually here
  const students = await db.student.findMany({
    where,
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    take: 100,
  });

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-black">المشرفين والأدمن 👥</h1>
      <p className="mt-2 text-sm text-muted">
        عيّن مشرفين يوافقوا على عمليات الدفع ويردوا على أسئلة الطلاب، أو أدمن يقدر يظبط كل حاجة.
        الملغي بيقدر يعدّل الصفوف والأسعار والإعدادات بس — أدمن زي أوام كاملة.
      </p>

      <form className="mt-6 flex gap-2" action="/admin/staff">
        <input
          name="q"
          defaultValue={query}
          placeholder="دوّر بالاسم أو برقم الموبايل…"
          className="w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
        />
        <button className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md">
          بحث
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-3">
        {students.map((student) => (
          <div
            key={student.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <b>{student.name}</b>
                {student.id === me.id && (
                  <span className="text-xs text-muted">(أنت)</span>
                )}
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ROLE_BADGES[student.role]}`}>
                  {ROLE_LABELS[student.role]}
                </span>
              </div>
              <span dir="ltr" className="text-xs text-muted">
                {student.phone} · انضم {formatDate(student.createdAt)}
              </span>
            </div>

            {student.id === me.id ? (
              <span className="text-xs text-muted">مش بتقدر تغيّر دورك بنفسك</span>
            ) : (
              <form action={setStudentRoleAction} className="flex gap-2">
                <input type="hidden" name="studentId" value={student.id} />
                {student.role !== Role.MODERATOR && (
                  <button
                    name="role"
                    value={Role.MODERATOR}
                    className="rounded-xl border border-primary/40 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/10"
                  >
                    {student.role === Role.ADMIN ? "نزّله مشرف" : "عيّنه مشرف"}
                  </button>
                )}
                {student.role !== Role.ADMIN && (
                  <button
                    name="role"
                    value={Role.ADMIN}
                    className="rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-md"
                  >
                    عيّنه أدمن
                  </button>
                )}
                {student.role !== Role.STUDENT && (
                  <button
                    name="role"
                    value={Role.STUDENT}
                    className="rounded-xl border border-border px-3 py-1.5 text-xs font-bold text-muted hover:bg-border"
                  >
                    شيل منه الصلاحيات
                  </button>
                )}
              </form>
            )}
          </div>
        ))}
        {students.length === 0 && (
          <p className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted">
            مفيش نتائج للبحث ده
          </p>
        )}
      </div>
    </div>
  );
}
