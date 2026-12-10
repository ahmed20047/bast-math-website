import { requireAdmin } from "@/lib/auth";
import { getLandingMode, getPaymentSettings, getReferralDays } from "@/lib/settings";
import { saveLandingModeAction, savePaymentSettingsAction, saveReferralDaysAction } from "./actions";
import { SubmitButton } from "@/components/SubmitButton";

const inputClass =
  "w-full rounded-xl border border-border bg-background px-4 py-2.5 outline-none focus:border-primary";

export default async function AdminPaymentsPage() {
  await requireAdmin();
  const [settings, referralDays, landingMode] = await Promise.all([
    getPaymentSettings(),
    getReferralDays(),
    getLandingMode(),
  ]);

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-black">وسائل الدفع وإعدادات المنصة ⚙️</h1>
      <p className="mt-2 text-sm text-muted">
        البيانات دي بتظهر لكل الطلاب في صفحة الاشتراك وفي الفوتر — أول ما تحفظ بتتغير في كل مكان فوراً
      </p>

      <form action={savePaymentSettingsAction} className="mt-6 flex flex-col gap-5 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-black">💳 وسائل الدفع</h2>
        <label className="flex flex-col gap-1.5 text-sm">
          🏦 عنوان إنستاباي
          <input
            name="instapay"
            dir="ltr"
            required
            defaultValue={settings.instapay}
            placeholder="bast@instapay"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          📱 رقم فودافون كاش
          <input
            name="vodafoneCash"
            dir="ltr"
            required
            inputMode="numeric"
            defaultValue={settings.vodafoneCash}
            placeholder="01xxxxxxxxx"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          💬 رقم واتساب الدعم
          <input
            name="supportPhone"
            dir="ltr"
            required
            inputMode="numeric"
            defaultValue={settings.supportPhone}
            placeholder="01xxxxxxxxx"
            className={inputClass}
          />
          <span className="text-xs text-muted">
            بيظهر في زر الواتساب العائم وصفحة التواصل والفوتر
          </span>
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          ⚠️ ملاحظة بتظهر للطالب
          <input
            name="note"
            defaultValue={settings.note}
            placeholder="اكتب رقم هاتفك في تعليق التحويل"
            className={inputClass}
          />
        </label>

        <SubmitButton className="self-start">💾 حفظ بيانات الدفع</SubmitButton>
      </form>

      <form action={saveReferralDaysAction} className="mt-6 flex flex-col gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-6">
        <h2 className="text-lg font-black">🤝 مكافأة الإحالة</h2>
        <p className="text-sm text-muted">
          عدد الأيام المجانية اللي بياخدها الطالب لما صاحبه يشترك ويدفع — والنصوص في الموقع كلها بتتحدث لوحدها
        </p>
        <label className="flex flex-col gap-1.5 text-sm">
          أيام المكافأة
          <input
            name="days"
            type="number"
            min={1}
            max={365}
            required
            defaultValue={referralDays}
            className={`${inputClass} w-32`}
          />
        </label>
        <SubmitButton className="self-start">💾 حفظ المكافأة</SubmitButton>
      </form>

      <form action={saveLandingModeAction} className="mt-6 flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-black">🚧 صفحة «قريبًا» (Landing)</h2>
        <p className="text-sm text-muted">
          لو مفعّلة، أي زائر بيوع له صفحة «المنصة بتجهّز» بدل المنصة نفسها — انت ولوحة الإدارة بتضلوا تدخلوا عادي.
          التغيير بياخد حتى ٣٠ ثانية عشان يظهر للزوار.
        </p>
        <p className="text-sm font-bold">
          الحالة دلوقتي:{" "}
          {landingMode ? (
            <span className="text-primary">مفعّلة — الزوار بيشوفوا صفحة قريبًا</span>
          ) : (
            <span className="text-muted">متوقفة — المنصة ظاهرة للجميع</span>
          )}
        </p>
        <SubmitButton className="self-start">
          {landingMode ? "▶️ أرجِع المنصة للزوار" : "🚧 فعّل صفحة قريبًا"}
        </SubmitButton>
      </form>
    </div>
  );
}
