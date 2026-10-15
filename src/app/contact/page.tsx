import { Icon } from "@/components/Icon";
import { getPaymentSettings } from "@/lib/settings";

// live support number — always render at request time
export const instant = false;

export const metadata = { title: "تواصل معانا | بَسْط" };

export default async function ContactPage() {
  const support = (await getPaymentSettings()).supportPhone;
  const waLink = support ? `https://wa.me/${support.replace(/\D/g, "")}` : "#";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="animate-fade-up text-3xl font-black">تواصل معانا 💬</h1>
      <p className="mt-2 text-muted">
        أي سؤال عن الاشتراك أو الدروس أو عندك مشكلة؟ احنا معاك
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="animate-fade-up flex items-center gap-4 rounded-2xl border border-green-500/40 bg-green-500/5 p-6 transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-green-500 text-2xl text-white">
            ✆
          </span>
          <div>
            <h2 className="font-black text-green-600 dark:text-green-400">واتساب — الأسرع ⚡</h2>
            <p className="text-sm text-muted">ابعتلنا رسالة وهنرد في أسرع وقت</p>
            {support && <p dir="ltr" className="mt-1 text-sm font-bold">{support}</p>}
          </div>
        </a>

        <div className="animate-fade-up delay-1 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-black">⏰ مواعيد الرد</h2>
          <p className="mt-2 text-sm text-muted">
            يومياً من ١٠ صباحاً لـ ١٠ مساءً — الاستفسارات بتيجي بالترتيب
          </p>
        </div>

        <div className="animate-fade-up delay-2 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-black">❓ قبل ما تسأل</h2>
          <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-muted">
            <li>الاشتراك بيتفعل بعد مراجعة الإيصال — تابع حالته من لوحتك</li>
            <li>نسيت كلمة السر؟ كلم الدعم وهيغيّرها لك</li>
            <li>مشكلة في مشاهدة درس؟ ابعت صورة من الشاشة</li>
          </ul>
        </div>

        <div className="animate-fade-up delay-3 rounded-2xl bg-primary/5 p-6 text-center">
          <p className="text-sm font-bold">
            جاهز تبدأ؟{" "}
            <Icon name="rocket" size={20} animated className="align-middle" />
          </p>
          <a
            href="/"
            className="mt-3 inline-block rounded-xl bg-primary px-6 py-2.5 font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
          >
            اختار صفك وابدأ
          </a>
        </div>
      </div>
    </div>
  );
}
