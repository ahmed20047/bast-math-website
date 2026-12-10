import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import {
  upsertGradeAction,
  deleteGradeAction,
  upsertPackageAction,
} from "./actions";

export default async function AdminGradesPage() {
  await requireAdmin();
  const grades = await db.grade.findMany({
    orderBy: { order: "asc" },
    include: {
      lessons: { orderBy: { order: "asc" } },
      packages: true,
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-black">الصفوف والدروس</h1>

      {/* add grade */}
      <form
        action={upsertGradeAction}
        className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-5"
      >
        <label className="flex flex-col gap-1 text-sm">
          اسم الصف
          <input name="name" required placeholder="الصف الرابع الابتدائي" className="admin-input" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          الرابط (slug)
          <input name="slug" required dir="ltr" placeholder="grade-4-primary" className="admin-input" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          الترتيب
          <input name="order" required type="number" min={1} className="admin-input w-20" />
        </label>
        <button className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">
          + إضافة صف
        </button>
      </form>

      {/* grades list */}
      <div className="mt-8 flex flex-col gap-4">
        {grades.map((grade) => (
          <div key={grade.id} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black">{grade.name}</h2>
                <p className="text-sm text-muted">
                  {grade.lessons.length} درس • {grade.slug}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/admin/grades/${grade.id}`}
                  className="rounded-xl bg-primary/10 px-4 py-2 text-sm font-bold text-primary"
                >
                  إدارة الدروس
                </Link>
                <form
                  action={async () => {
                    "use server";
                    await deleteGradeAction(grade.id);
                  }}
                >
                  <button className="rounded-xl bg-red-500/10 px-4 py-2 text-sm font-bold text-red-500">
                    حذف الصف
                  </button>
                </form>
              </div>
            </div>

            {/* packages */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {grade.packages.map((pkg) => (
                <form
                  key={pkg.id}
                  action={upsertPackageAction}
                  className="rounded-xl border border-border p-4 text-sm"
                >
                  <input type="hidden" name="id" value={pkg.id} />
                  <p className="font-bold">
                    {{ MONTHLY: "شهر واحد", THREE_MONTHS: "٣ شهور", REVIEWS_ONLY: "مراجعات فقط" }[
                      pkg.type
                    ] ?? pkg.type}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      name="priceEgp"
                      type="number"
                      step="0.01"
                      min={0}
                      defaultValue={pkg.pricePiastres / 100}
                      className="admin-input"
                      aria-label="السعر بالجنيه"
                    />
                    <span className="text-muted">ج.م</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      name="durationDays"
                      type="number"
                      min={1}
                      defaultValue={pkg.durationDays}
                      className="admin-input"
                      aria-label="المدة بالأيام"
                    />
                    <span className="text-muted">يوم</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <label className="flex items-center gap-1.5">
                      <input type="checkbox" name="isActive" defaultChecked={pkg.isActive} />
                      مفعلة
                    </label>
                    <button className="rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
                      حفظ
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-muted">الحالي: {formatPrice(pkg.pricePiastres)}</p>
                </form>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style>{`.admin-input { width: 100%; border-radius: 0.75rem; border: 1px solid var(--border); background: var(--background); padding: 0.5rem 0.75rem; outline: none; } .admin-input:focus { border-color: var(--primary); }`}</style>
    </div>
  );
}
