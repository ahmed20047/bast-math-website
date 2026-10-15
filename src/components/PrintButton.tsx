"use client";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-xl bg-primary px-6 py-2.5 font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
    >
      🖨️ اطبع أو احفظ PDF
    </button>
  );
}
