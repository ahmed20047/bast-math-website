import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { createCouponAction, toggleCouponAction, deleteCouponAction } from "./actions";

export default async function AdminCouponsPage() {
  await requireAdmin();
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="text-2xl font-black">كوبونات الخصم 🎟️</h1>

      {/* create */}
      <form
        action={createCouponAction}
        className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-5"
      >
        <label className="flex flex-col gap-1 text-sm">
          الكود
          <input
            name="code"
            required
            dir="ltr"
            placeholder="BAST10"
            className="w-40 rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          نسبة الخصم %
          <input
            name="discountPercent"
            type="number"
            min={1}
            max={90}
            className="w-24 rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
          />
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/5 px-4 py-3 text-sm font-bold text-amber-600 dark:text-amber-400">
          <input type="checkbox" name="grantsFree" />
          🎁 كوبون مجاني — يفعّل الكورس فوراً بدون موافقتك
        </label>
        <button className="rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground">
          + إنشاء الكوبون
        </button>
      </form>

      {/* list */}
      <div className="mt-8 flex flex-col gap-3">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5"
          >
            <div>
              <p dir="ltr" className="text-lg font-black tracking-wide text-primary">
                {coupon.code}
                {coupon.grantsFree && (
                  <span className="mr-2 rounded-full bg-amber-500/10 px-2.5 py-0.5 align-middle text-xs font-bold text-amber-500">
                    🎁 مجاني
                  </span>
                )}
              </p>
              <p className="text-sm text-muted">
                {coupon.grantsFree
                  ? "يفعّل الكورس فوراً بدون دفع"
                  : `خصم ${coupon.discountPercent}%`}{" "}
                • استُخدم {coupon.usedCount} مرة • {formatDate(coupon.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  coupon.isActive ? "bg-green-500/10 text-green-500" : "bg-muted/10 text-muted"
                }`}
              >
                {coupon.isActive ? "شغال" : "متوقف"}
              </span>
              <form
                action={async () => {
                  "use server";
                  await toggleCouponAction(coupon.id);
                }}
              >
                <button className="rounded-xl bg-primary/10 px-4 py-2 text-xs font-bold text-primary">
                  {coupon.isActive ? "إيقاف" : "تشغيل"}
                </button>
              </form>
              <form
                action={async () => {
                  "use server";
                  await deleteCouponAction(coupon.id);
                }}
              >
                <button className="rounded-xl bg-red-500/10 px-4 py-2 text-xs font-bold text-red-500">
                  حذف
                </button>
              </form>
            </div>
          </div>
        ))}
        {coupons.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            مفيش كوبونات — اعمل أول واحد من فوق 🎟️
          </p>
        )}
      </div>
    </div>
  );
}
