export const metadata = { title: "سياسة الاسترجاع | بَسْط" };

const POINTS = [
  {
    icon: "✅",
    title: "فيه استرجاع خلال ٤٨ ساعة",
    body: "لو اشتراكك لسه ما اتفعلش أو حصل عطل تقني من طرفنا منعك من المشاهدة — بترجعلك فلوسك كاملة خلال ٤٨ ساعة من التواصل معانا.",
  },
  {
    icon: "⏱️",
    title: "بعد ٤٨ ساعة من التفعيل",
    body: "لأن الدروس بتتفتح فوراً بعد التفعيل ومش ممكن 'ترجّعها'، مش بنقدر نرجع قيمة الاشتراك بعد بدء المشاهدة الفعلية — عشان كده جرب الدرس المجاني الأول!",
  },
  {
    icon: "🔁",
    title: "تحويل بدل الاسترجاع",
    body: "لو اشتركت في صف بالغلط، بنقدر نحوّل قيمة اشتراكك لصف تاني (بفرق السعر لو موجود) بدل الاسترجاع.",
  },
  {
    icon: "🚫",
    title: "الحالات اللي مفيهاش استرجاع",
    body: "الحسابات المحظورة بسبب مخالفة الشروط (تسريب الدروس أو مشاركة الحساب) مش بترجع ليها فلوس.",
  },
];

export default function RefundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="animate-fade-up text-3xl font-black">سياسة الاسترجاع 💳</h1>
      <p className="mt-2 text-sm text-muted">آخر تحديث: أكتوبر ٢٠٢٦</p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {POINTS.map((point, i) => (
          <div
            key={point.title}
            className={`animate-fade-up delay-${i + 1} rounded-2xl border border-border bg-card p-6`}
          >
            <span className="text-3xl">{point.icon}</span>
            <h2 className="mt-2 font-black">{point.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{point.body}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 rounded-2xl bg-primary/5 p-5 text-center text-sm text-muted">
        أي حالة خاصة؟ اتواصل معانا وهنحلها مع بعض — رضاك أهم حاجة عندنا 🤝
      </p>
    </div>
  );
}
