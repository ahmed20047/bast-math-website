export const metadata = { title: "سياسة الخصوصية | بَسْط" };

const SECTIONS = [
  {
    title: "البيانات اللي بنجمعها",
    items: [
      "الاسم ورقم الهاتف — لإنشاء حسابك والتواصل معاك",
      "كلمة السر — بتتخزن مشفّرة بالكامل ومحدش يقدر يقراها (حتى الإدارة)",
      "صورة البروفايل — اختيارية، وبتشوفها أنت والإدارة بس",
      "صورة إيصال الدفع — بتتشاف من الإدارة بس لمراجعة الاشتراك",
      "سجل الدروس اللي شفتها — عشان تتابع تقدمك ونعرف أكثر الدروس إقبالاً",
    ],
  },
  {
    title: "إيه اللي بنعمله بيها",
    body: "بنستخدم بياناتك في تشغيل حسابك وتفعيل اشتراكاتك والدعم الفني بس — ومش بنبيعها ولا نشاركها مع أي جهة خارجية.",
  },
  {
    title: "العلامة المائية",
    body: "اسمك وآخر ٤ أرقام من رقم هاتفك بيظهروا بشكل متحرك فوق الفيديوهات أثناء المشاهدة — ده لحماية الدروس من التسريب، وليه صلاحية قانونية في حالة النشر.",
  },
  {
    title: "أمان البيانات",
    body: "كلمات السر مشفرة بخوارزمية bcrypt، والجلسات محمية بتشفير، وصفحات الحساب والإدارة محمية ومش بتتخزن في كاش المتصفح.",
  },
  {
    title: "حقوقك",
    body: "تقدر تعدّل اسمك وصورتك وكلمة سرك من إعدادات الحساب في أي وقت. ولطلب حذف حسابك نهائياً، تواصل مع الدعم.",
  },
  {
    title: "الأطفال والخصوصية",
    body: "المنصة موجهة لطلاب المدارس، فبالتالي بنشجع أولياء الأمور على مراجعة الشروط دي مع أبنائهم والإشراف على استخدامهم.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="animate-fade-up text-3xl font-black">سياسة الخصوصية 🔐</h1>
      <p className="mt-2 text-sm text-muted">آخر تحديث: أكتوبر ٢٠٢٦</p>
      <div className="mt-8 flex flex-col gap-6">
        {SECTIONS.map((section, i) => (
          <section
            key={section.title}
            className={`animate-fade-up delay-${(i % 6) + 1} rounded-2xl border border-border bg-card p-6`}
          >
            <h2 className="font-black text-primary">{section.title}</h2>
            {section.items ? (
              <ul className="mt-2 list-inside list-disc space-y-1.5 text-muted">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 leading-relaxed text-muted">{section.body}</p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
