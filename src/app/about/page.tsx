import Link from "next/link";
import { Icon } from "@/components/Icon";

export const metadata = { title: "عن المدرس 👨‍🏫 | بَسْط" };

const STATS = [
  { value: "+١٠", label: "سنوات خبرة تدريس" },
  { value: "+٥٠٠", label: "طالب وطالبة" },
  { value: "٩", label: "صفوف دراسية" },
  { value: "١٠٠٪", label: "شغف بالرياضيات" },
];

const POINTS = [
  {
    icon: "🎯",
    title: "الفلسفة: البساطة",
    body: "أي مسألة رياضيات هي ٣ خطوات بسيطة لو اتشرحت صح — شغلنا كله إننا نكسر الخوف من الرياضيات سؤال بسؤال.",
  },
  {
    icon: "🎬",
    title: "دروس مش محاضرات",
    body: "كل درس مسجل بإعداد مسبق: أمثلة تتدرج من السهل للصعب، وتركيز على النقط اللي بيقع فيها الطلاب فعلاً.",
  },
  {
    icon: "📝",
    title: "متابعة بمعنى الكلمة",
    body: "اختبار بعد كل درس، مراجعات قبل الامتحانات، وتقدمك قدامك بالأرقام — مش كلام إيجابي بس.",
  },
];

export default function AboutPage() {
  // TODO: بدّل البيانات دي ببيانات المدرس الحقيقية (الصورة ضع رابطها أو ارفعها في public)
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      {/* intro card */}
      <section className="card animate-fade-up flex flex-col items-center gap-8 rounded-3xl p-8 sm:flex-row sm:p-10">
        {/* placeholder avatar — بدلها بصورة حقيقية */}
        <span className="grid h-32 w-32 shrink-0 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-emerald-600 text-5xl font-black text-white shadow-xl">
          ح
        </span>
        <div className="text-center sm:text-start">
          <h1 className="text-3xl font-black">
            أ. حمادة زكي <span className="text-primary">👨‍🏫</span>
          </h1>
          <p className="mt-1 font-bold text-primary">مدرس الرياضيات — مؤسس منصة بَسْط</p>
          <p className="mt-3 leading-relaxed text-muted">
            «أنا مصدق إن مفيش طالب "ضعيف في الرياضيات" — فيه شرح مش واصله.
            وكل درس على المنصة ده بيتعمل بعناية عشان يوصلك أبسط وأوضح صورة ممكنة.»
          </p>
        </div>
      </section>

      {/* stats */}
      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <div key={stat.label} className={`card animate-pop delay-${i + 1} p-5 text-center`}>
            <p className="text-3xl font-black text-primary">{stat.value}</p>
            <p className="mt-1 text-sm text-muted">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* philosophy */}
      <section className="mt-10 flex flex-col gap-4">
        {POINTS.map((point, i) => (
          <div key={point.title} className={`card animate-fade-up delay-${i + 1} flex gap-4 p-6`}>
            <span className="animate-float text-4xl">{point.icon}</span>
            <div>
              <h2 className="font-black">{point.title}</h2>
              <p className="mt-1 leading-relaxed text-muted">{point.body}</p>
            </div>
          </div>
        ))}
      </section>

      {/* CTA */}
      <div className="animate-fade-up mt-10 rounded-3xl bg-gradient-to-r from-teal-500 to-emerald-500 p-8 text-center text-white shadow-xl">
        <h2 className="text-2xl font-black">جاهز تبدأ رحلتك معانا؟ 🚀</h2>
        <p className="mt-2 opacity-90">اختار صفك وابدأ أول درس — وفيه درس تجريبي مجاني تستنيني فيه</p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-white px-8 py-3 font-black text-teal-600 shadow-lg transition-transform hover:scale-105 active:scale-95"
        >
          ابدأ الآن
        </Link>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        <Icon name="bulb" size={14} className="align-middle" /> صفحة تعريفية — بيانات المدرس والصورة بتتحدث من الإدارة
      </p>
    </div>
  );
}
