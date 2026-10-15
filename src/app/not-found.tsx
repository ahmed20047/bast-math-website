import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="animate-float text-7xl">🧮</p>
      <h1 className="mt-6 text-3xl font-black">الصفحة دي مش موجودة!</h1>
      <p className="mt-3 text-muted">
        يا إما اللينك قديم يا إما كتبته غلط — بس متقلقش، الرياضيات مش هتضيع منك
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
        >
          الصفحة الرئيسية
        </Link>
        <Link
          href="/contact"
          className="rounded-xl bg-primary/10 px-6 py-3 font-bold text-primary transition-transform hover:scale-105 active:scale-95"
        >
          كلم الدعم
        </Link>
      </div>
    </div>
  );
}
