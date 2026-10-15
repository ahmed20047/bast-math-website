import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Icon } from "./Icon";
import { getStudent } from "@/lib/auth";
import { getPaymentSettings, getReferralDays } from "@/lib/settings";

const FEATURES = [
  "🎬 دروس مسجلة تشوفها في وقتك",
  "🔁 مراجعات شاملة قبل الامتحانات",
  "🔒 حماية للدروس وعلامة مائية",
  "📊 متابعة تقدمك درس بدرس",
  "📱 يشتغل على الموبايل والكمبيوتر",
  "🤝 ادعُ صاحبك وخد يوم مجاني",
];

const LEGAL = [
  { href: "/terms", label: "الشروط والأحكام" },
  { href: "/privacy", label: "سياسة الخصوصية" },
  { href: "/refund", label: "سياسة الاسترجاع" },
];

async function FooterInner() {
  // payment data reads the DB — can't be prerendered
  await connection();
  const payment = await getPaymentSettings();
  const support = payment.supportPhone;
  const year = 2026;
  const referralDays = await getReferralDays();
  const student = await getStudent();

  // links follow the visitor: logged-in sees their pages, guests see signup
  const QUICK = [
    { href: "/", label: "كل الصفوف" },
    { href: "/about", label: "عن المدرس 👨‍🏫" },
    { href: "/contact", label: "تواصل معانا" },
    ...(student
      ? [
          { href: "/dashboard", label: "لوحتي" },
          { href: "/dashboard/settings", label: "إعدادات حسابي" },
        ]
      : [
          { href: "/signup", label: "حساب جديد" },
          { href: "/login", label: "تسجيل الدخول" },
        ]),
  ];

  return (
    <footer className="mt-4 border-t border-border bg-card">
      <div className="header-rainbow h-[3px]" aria-hidden />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* brand */}
        <div>
          <Link href="/" className="flex items-center gap-2 text-2xl font-black text-primary">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-lg text-primary-foreground shadow-md">
              √
            </span>
            بَسْط
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            منصة دروس الرياضيات من الصف الأول الابتدائي للثالث الإعدادي —
            نفهّم الرياضيات وبَسْط ناها ليك 💪
          </p>
          {support && (
            <p className="mt-4 text-sm">
              <span className="text-muted">للدعم: </span>
              <span dir="ltr" className="font-bold">{support}</span>
            </p>
          )}
        </div>

        {/* features */}
        <div>
          <h3 className="font-black">ليه بَسْط؟ ✨</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {FEATURES.map((feature, i) => (
              <li key={feature}>
                {i === FEATURES.length - 1
                  ? `🤝 ادعُ صاحبك وخد ${referralDays.toLocaleString("ar-EG")} يوم مجاني`
                  : feature}
              </li>
            ))}
          </ul>
        </div>

        {/* quick links */}
        <div>
          <h3 className="font-black">روابط سريعة 🔗</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {QUICK.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-muted transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* legal + payments */}
        <div>
          <h3 className="font-black">قوانين المنصة 📋</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {LEGAL.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-muted transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {payment.instapay && (
            <div className="mt-5 rounded-xl border border-border p-3 text-xs text-muted">
              <p className="font-bold text-foreground">💳 وسائل الدفع</p>
              <p className="mt-1">إنستاباي: <span dir="ltr">{payment.instapay}</span></p>
              <p>فودافون كاش متاح برضه</p>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-muted sm:flex-row">
          <p>© {year} بَسْط — كل الحقوق محفوظة</p>
          <p>
            Made by{" "}
            <a
              href="https://github.com/ahmed20047"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary hover:underline"
            >
              Ahmed Osama Mohamed
            </a>
          </p>
          <p className="flex items-center gap-1.5">
            <Icon name="bulb" size={16} /> الرياضيات لما تتشرح صح تبقى <b className="text-primary">بَسْط</b>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function Footer() {
  return (
    <Suspense fallback={<footer className="border-t border-border bg-card" style={{ minHeight: 200 }} aria-hidden />}>
      <FooterInner />
    </Suspense>
  );
}
