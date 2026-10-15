"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { playPop } from "@/lib/sounds";

/** referral code + shareable link with copy button */
export function ReferralCard({ code, days }: { code: string; days: number }) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);

  const link = `${location.origin}/signup?ref=${code}`;

  async function copy(value: string, what: "code" | "link") {
    await navigator.clipboard.writeText(value);
    playPop();
    setCopied(what);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="animate-fade-up delay-3 rounded-2xl border border-primary/30 bg-primary/5 p-6 lg:col-span-2">
      <h2 className="flex items-center gap-2 text-lg font-black">
        ادعُ أصحابك وخد {days.toLocaleString("ar-EG")} يوم مجاني 🤝
        <Icon name="gift" size={26} animated />
      </h2>
      <p className="mt-1 text-sm text-muted">
        ابعت الكود أو اللينك لصاحبك — أول ما يشترك ويدفع، يتفعللك {days.toLocaleString("ar-EG")} يوم مجاني على صفه تلقائياً
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={() => copy(code, "code")}
          dir="ltr"
          className="rounded-xl border-2 border-dashed border-primary bg-card px-5 py-2.5 font-black tracking-widest text-primary transition-transform hover:scale-105 active:scale-95"
        >
          {copied === "code" ? "✓ اتنسخ!" : code}
        </button>
        <button
          onClick={() => copy(link, "link")}
          className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95"
        >
          {copied === "link" ? "✓ اتنسخ اللينك!" : "نسخ لينك الدعوة"}
        </button>
      </div>
    </div>
  );
}
