import Link from "next/link";
import { db } from "@/lib/db";
import { FloatingMath } from "@/components/FloatingMath";
import { HeroIllustration } from "@/components/HeroIllustration";
import { Reveal } from "@/components/Reveal";
import { StatCounter } from "@/components/StatCounter";
import { getReferralDays } from "@/lib/settings";

// live DB data — always render at request time
import { Icon } from "@/components/Icon";

const STEPS = [
  { n: "١", icon: "backpack", title: "اختار صفك", desc: "من الأول الابتدائي للثالث الإعدادي" },
  { n: "٢", icon: "gift", title: "اختار الباقة", desc: "شهر، ٣ شهور، أو مراجعات فقط" },
  { n: "٣", icon: "camera", title: "حوّل وصوّر الإيصال", desc: "إنستاباي أو فودافون كاش وارفع الصورة" },
  { n: "٤", icon: "rocket", title: "ابدأ المتعة", desc: "بعد المراجعة تفتحلك كل الدروس" },
];

// cheerful color per grade, in rainbow order
const GRADE_COLORS = [
  "from-rose-400 to-rose-500",
  "from-orange-400 to-orange-500",
  "from-amber-400 to-amber-500",
  "from-lime-400 to-lime-500",
  "from-emerald-400 to-emerald-500",
  "from-cyan-400 to-cyan-500",
  "from-sky-400 to-sky-500",
  "from-violet-400 to-violet-500",
  "from-fuchsia-400 to-fuchsia-500",
];

// questions parents and students actually ask — matched to the payment flow
const FAQS = [
  {
    q: "ادفع إزاي؟",
    a: "إنستاباي أو فودافون كاش — بعد التحويل بصوّر الإيصال وارفع الصورة من صفحة الاشتراك، وخلص! أول ما الإدارة تراجع التحويل بتفتحلك الدروس فورًا.",
  },
  {
    q: "الاشتراك بياخد قد إيه؟",
    a: "فيه 3 باقات لكل صف: شهرية، 3 شهور (بتوفرلك أكتر)، وباقة مراجعات لو عايز المراجعات بس. الأسعار بتظهر على صفحة كل صف.",
  },
  {
    q: "الدروس بتتفتح امتى بالظبط؟",
    a: "أول ما يتمت الموافقة على إيصالك — بيوصلك إشعار في المنصة ورسالة على واتساب لو سجلت رقمك. عادة المراجعة بتاخد وقت قصير جدًا في مواعيد العمل.",
  },
  {
    q: "أقدر أشوف الدروس على إيه؟",
    a: "أي موبايل أو كمبيوتر — المنصة بتشتغل على المتصفح مباشرة، وبتقدر تثبّتها كتطبيق على الموبايل من المتصفح نفسه. الدروس متسجلة فتشوفها في وقتك وتكررها زي ما تحب.",
  },
  {
    q: "لو حصلت مشكلة في الدفع؟",
    a: "كلّم الدعم على واتساب من زرار التواصل اللي في الموقع — هنلاقي حل. وفيه سياسة استرجاع واضحة تحب ترجع لها في أي وقت.",
  },
  {
    q: "فيه دروس مجانية أجرب بيها؟",
    a: "أيوه! في كل صف فيه درس مجاني بمعاينة — بصوّر على «درس مجاني» في صفحة الصف وشوف أسلوب الشرح قبل ما تدفع أي حاجة.",
  },
];

export default async function HomePage() {
  const [grades, studentsCount, activeSubs, lessonsCount, previews] = await Promise.all([
    db.grade.findMany({
      orderBy: { order: "asc" },
      include: { _count: { select: { lessons: true } } },
    }),
    db.student.count(),
    db.subscription.count({ where: { expiresAt: { gt: new Date() }, paused: false } }),
    db.lesson.count(),
    db.lesson.findMany({ where: { isPreview: true }, select: { id: true, gradeId: true } }),
  ]);

  const previewByGrade = new Map(previews.map((p) => [p.gradeId, p.id]));
  const referralDays = await getReferralDays();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* hero */}
      <section className="hero-glow card relative overflow-hidden rounded-3xl p-8 sm:p-14">
        <FloatingMath />
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" aria-hidden />
        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          <div className="text-center lg:text-start">
            <h1 className="text-4xl font-black sm:text-5xl">
              الرياضيات{" "}
              <span className="text-brand-gradient">بَسْط</span>{" "}
              ناها لك ✨
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-muted max-lg:mx-auto">
              دروس مسجلة ومراجعات شاملة من الصف الأول الابتدائي لحد الثالث الإعدادي —
              ادرس في وقتك، وكرر الدرس زي ما تحب.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <a
                href="#grades"
                className="rounded-xl bg-primary px-7 py-3 font-black text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
              >
                🚀 ابدأ الآن
              </a>
              {previews[0] && (
                <a
                  href={`/watch/${previews[0].id}`}
                  className="rounded-xl border-2 border-primary/50 px-7 py-3 font-bold text-primary transition-transform hover:scale-105 active:scale-95"
                >
                  🎬 جرب درس مجاني
                </a>
              )}
            </div>
          </div>
          <HeroIllustration className="mx-auto w-full max-w-md animate-float drop-shadow-xl" />

          {/* social proof — animated count-up */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
            <span className="rounded-full bg-primary/10 px-4 py-1.5 text-primary">
              👥 <StatCounter value={studentsCount} /> طالب انضم لينا
            </span>
            <span className="rounded-full bg-amber-500/10 px-4 py-1.5 text-amber-500">
              📚 <StatCounter value={lessonsCount} /> درس متاح
            </span>
            <span className="rounded-full bg-green-500/10 px-4 py-1.5 text-green-500">
              ✅ <StatCounter value={activeSubs} /> اشتراك نشط
            </span>
          </div>

          {/* referral hint */}
          <p className="mt-4 text-sm text-muted">
            🤝 ادعُ صديقك بكود الإحالة بتاعك — أول ما يشترك تاخد <b className="text-primary">{referralDays.toLocaleString("ar-EG")} يوم مجاني</b>!
          </p>
        </div>
      </section>

      {/* grades grid */}
      <section id="grades" className="mt-14 scroll-mt-24">
        <h2 className="mb-6 flex items-center gap-2 text-2xl font-black">
          اختار صفك
          <Icon name="target" size={28} animated />
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grades.map((grade, i) => (
            <Reveal key={grade.id} delay={(i % 6) * 60}>
              <Link
                href={`/grades/${grade.slug}`}
                className="card group block h-full p-6 hover:-translate-y-1"
              >
              <div className="flex items-center gap-4">
                <span
                  className={`animate-wiggle grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${GRADE_COLORS[i % GRADE_COLORS.length]} text-xl font-black text-white shadow-md`}
                >
                  {grade.order}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-bold group-hover:text-primary">{grade.name}</h3>
                  <p className="text-sm text-muted">
                    {grade._count.lessons > 0
                      ? `${grade._count.lessons.toLocaleString("ar-EG")} درس متاح + مراجعات`
                      : "المحتوى بيتجهز — قريبًا"}
                  </p>
                  {previewByGrade.has(grade.id) && (
                    <span className="mt-1 inline-block rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-bold text-blue-500">
                      🎬 فيه درس مجاني جرّبه
                    </span>
                  )}
                </div>
                <span className="mr-auto text-muted transition-all group-hover:-translate-x-1 group-hover:text-primary">
                  ←
                </span>
              </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* how to subscribe */}
      <section className="mt-16">
        <h2 className="mb-6 flex items-center gap-2 text-2xl font-black">
          إزاي تشترك؟
          <Icon name="bulb" size={28} animated />
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal key={step.n} delay={i * 90}>
              <div className="card h-full p-6 text-center hover:-translate-y-1">
                <Icon name={step.icon} size={48} animated className="mx-auto drop-shadow-md" />
                <span className="mx-auto mt-3 grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-black text-primary-foreground">
                  {step.n}
                </span>
                <h3 className="mt-2 font-bold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted">{step.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ — the questions parents ask before paying */}
      <section className="mt-16 faq">
        <h2 className="mb-6 flex items-center gap-2 text-2xl font-black">
          أسئلة بتتكرر كتير
          <Icon name="bulb" size={28} animated />
        </h2>
        <div className="flex flex-col gap-3">
          {FAQS.map((f, i) => (
            <Reveal key={f.q} delay={i * 50}>
              <details>
                <summary>
                  {f.q}
                  <span className="faq-arrow">◀</span>
                </summary>
                <p className="faq-body">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
