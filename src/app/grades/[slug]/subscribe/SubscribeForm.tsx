"use client";

import { useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { compressImage } from "@/lib/compress";
import { playPop, playSuccess } from "@/lib/sounds";
import { formatPrice } from "@/lib/format";

const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary";

export function SubscribeForm({
  packages,
  payment,
  gradeName,
}: {
  packages: {
    id: string;
    label: string;
    price: string;
    pricePiastres: number;
    durationDays: number;
  }[];
  payment: { instapay: string; vodafoneCash: string; note: string };
  gradeName: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{
    code: string;
    percent: number;
    grantsFree: boolean;
  } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  const pkg = packages.find((p) => p.id === selected);
  const finalPrice =
    pkg && coupon && !coupon.grantsFree
      ? formatPrice(Math.round((pkg.pricePiastres * (100 - coupon.percent)) / 100))
      : pkg?.price;

  async function handleCoupon() {
    setCouponMsg(null);
    const { validateCouponAction } = await import("./coupon-action");
    const result = await validateCouponAction(couponInput);
    if (result.ok) {
      setCoupon({
        code: couponInput.trim().toUpperCase(),
        percent: result.percent,
        grantsFree: result.grantsFree,
      });
      setCouponMsg(
        result.grantsFree
          ? "🎉 الكود ده كوبون مجاني — فعّل الكورس دلوقتي!"
          : `✓ الكود شغال — خصم ${result.percent}%`
      );
    } else {
      setCoupon(null);
      setCouponMsg(result.error);
    }
  }

  async function handleFreeRedeem() {
    if (!selected || !coupon) return;
    setRedeeming(true);
    setError(null);
    try {
      const { redeemFreeCouponAction } = await import("./free-redeem-action");
      const result = await redeemFreeCouponAction(selected, coupon.code);
      if (result && !result.ok) {
        setError(result.error ?? "حصل خطأ");
        setRedeeming(false);
      }
      // success → the action redirects to /dashboard
    } catch {
      // redirect() throws internally on success — ignore
      setRedeeming(false);
    }
  }

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    playPop();
    setCopied(value);
    setTimeout(() => setCopied(null), 1500);
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    setLoading(true);
    try {
      // shrink big phone screenshots before they leave the browser
      const file = formData.get("image");
      if (file instanceof File && file.size > 0) {
        formData.set("image", await compressImage(file));
      }
      const { createReceiptAction } = await import("./actions");
      const result = await createReceiptAction(null, formData);
      if (typeof result === "string") setError(result);
      else playSuccess();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* packages */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {packages.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelected(p.id)}
            className={`rounded-2xl border-2 p-6 text-center transition-all ${
              selected === p.id
                ? "border-primary bg-primary/5"
                : "border-border bg-card hover:border-primary/50"
            }`}
          >
            <h3 className="text-lg font-black">{p.label}</h3>
            <p className="mt-2 text-2xl font-black text-primary">{p.price}</p>
            <p className="mt-1 text-xs text-muted">
              {p.label === "مراجعات فقط"
                ? "تفتح دروس المراجعة بس"
                : `سارية ${p.durationDays} يوم`}
            </p>
          </button>
        ))}
      </div>

      {selected && pkg && (
        <>
          {/* coupon */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-black">عندك كود خصم؟ 🎟️</h2>
            <div className="mt-3 flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                dir="ltr"
                placeholder="BAST10"
                className="w-40 rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={handleCoupon}
                className="rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-bold text-primary transition-transform active:scale-95"
              >
                تطبيق
              </button>
              {coupon && (
                <span className="self-center rounded-full bg-green-500/10 px-3 py-1 text-xs font-bold text-green-500">
                  -{coupon.percent}%
                </span>
              )}
            </div>
            {couponMsg && (
              <p className={`mt-2 text-sm ${coupon ? "text-green-500" : "text-red-500"}`}>{couponMsg}</p>
            )}
          </div>

          {coupon?.grantsFree ? (
            <div className="animate-pop rounded-2xl border-2 border-primary bg-primary/5 p-8 text-center">
              <h2 className="text-xl font-black">🎉 مبروك! الكورس مجاني عليك</h2>
              <p className="mt-2 text-sm text-muted">
                هتفتحلك كل دروس {gradeName} فوراً — بدون دفع وبدون انتظار موافقة
              </p>
              <button
                onClick={handleFreeRedeem}
                disabled={redeeming}
                className="mt-5 rounded-xl bg-primary px-8 py-3 text-lg font-black text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                {redeeming ? "جاري التفعيل..." : "🎁 فعّل الكورس دلوقتي"}
              </button>
              {error && (
                <p className="mt-3 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-500">{error}</p>
              )}
            </div>
          ) : (
          <>
          {/* payment instructions */}
          <div className="rounded-2xl border border-border bg-card p-6">
            {coupon ? (
              <h2 className="text-lg font-black">
                ١. حوّل مبلغ{" "}
                <span className="text-muted line-through">{pkg.price}</span>{" "}
                <span className="text-primary">{finalPrice}</span>{" "}
                <span className="text-sm text-muted">(بعد خصم {coupon.percent}%)</span>
              </h2>
            ) : (
              <h2 className="text-lg font-black">١. حوّل مبلغ {pkg.price}</h2>
            )}
            <input type="hidden" name="couponCode" value={coupon?.code ?? ""} />
            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
                <div>
                  <p className="text-xs text-muted">إنستاباي</p>
                  <p dir="ltr" className="font-bold">{payment.instapay}</p>
                </div>
                <button onClick={() => copy(payment.instapay)} className="text-sm font-bold text-primary">
                  {copied === payment.instapay ? "✓ اتنسخ" : "نسخ"}
                </button>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
                <div>
                  <p className="text-xs text-muted">فودافون كاش</p>
                  <p dir="ltr" className="font-bold">{payment.vodafoneCash}</p>
                </div>
                <button onClick={() => copy(payment.vodafoneCash)} className="text-sm font-bold text-primary">
                  {copied === payment.vodafoneCash ? "✓ اتنسخ" : "نسخ"}
                </button>
              </div>
              <p className="rounded-xl bg-amber-500/10 px-4 py-2.5 text-sm text-amber-600 dark:text-amber-400">
                ⚠️ {payment.note}
              </p>
            </div>
          </div>

          {/* upload */}
          <form action={handleSubmit} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-black">٢. ارفع صورة الإيصال</h2>
            <input type="hidden" name="packageId" value={selected} />
            <div className="mt-4 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-sm">
                صورة إيصال التحويل (PNG / JPG — أقصى ٥ ميجا)
                <input
                  type="file"
                  name="image"
                  required
                  accept="image/png,image/jpeg,image/webp"
                  className={inputClass}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                ملاحظة (اختياري)
                <input name="note" className={inputClass} placeholder="مثال: حوّلت من فودافون كاش الساعة 3" />
              </label>
              {error && (
                <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-500">{error}</p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground disabled:opacity-50"
              >
                {loading ? "جاري الإرسال..." : "إرسال الطلب"}
              </button>
              <p className="text-center text-xs text-muted">
                بعد المراجعة من الإدارة يتفعل اشتراكك في حسابك
              </p>
            </div>
          </form>
          </>
          )}
        </>
      )}
    </div>
  );
}
