"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <p className="animate-float text-7xl">😅</p>
      <h1 className="mt-6 text-3xl font-black">حصل خطأ غير متوقع</h1>
      <p className="mt-3 text-muted">
        مش مشكلتك — جرّب تاني، ولو اتكررت كلم الدعم
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
        >
          🔄 جرّب تاني
        </button>
        <a
          href="/"
          className="rounded-xl bg-primary/10 px-6 py-3 font-bold text-primary transition-transform hover:scale-105 active:scale-95"
        >
          الرئيسية
        </a>
      </div>
    </div>
  );
}
