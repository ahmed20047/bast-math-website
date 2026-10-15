"use client";

import { useEffect, useState } from "react";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** digital countdown: day boxes (if any) + hours : minutes : seconds */
export function Countdown({ targetIso, label }: { targetIso: string; label: string }) {
  // initial values computed on the server so the digits show instantly
  function compute() {
    const diff = new Date(targetIso).getTime() - Date.now();
    if (diff <= 0) return null;
    return {
      d: Math.floor(diff / 86400000),
      h: Math.floor((diff % 86400000) / 3600000),
      m: Math.floor((diff % 3600000) / 60000),
      s: Math.floor((diff % 60000) / 1000),
    };
  }

  const [time, setTime] = useState(compute);
  const [done, setDone] = useState(false);

  useEffect(() => {
    function tick() {
      const next = compute();
      if (!next) {
        setDone(true);
        return;
      }
      setTime(next);
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetIso]);

  if (done) {
    return (
      <div className="animate-pop rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4 text-center">
        <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
          ⏳ {label} خلصت! حدّث الصفحة لشوف النتيجة والجائزة 🎁
        </p>
      </div>
    );
  }

  const current = time ?? compute() ?? { d: 0, h: 0, m: 0, s: 0 };
  const units = [
    ...(current.d > 0 ? [{ value: pad(current.d), label: current.d === 1 ? "يوم" : "أيام" }] : []),
    { value: pad(current.h), label: "ساعة" },
    { value: pad(current.m), label: "دقيقة" },
    { value: pad(current.s), label: "ثانية" },
  ];

  return (
    <div className="animate-pop rounded-2xl border border-amber-500/40 bg-amber-500/5 p-5 text-center">
      <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
        ⏳ {label} بتخلص بعد
      </p>
      <div className="mt-3 flex items-start justify-center gap-2" dir="ltr">
        {units.map((unit, i) => (
          <div key={unit.label} className="flex items-start gap-2">
            {i > 0 && <span className="pt-1.5 text-2xl font-black text-amber-500">:</span>}
            <div className="flex flex-col items-center">
              <span className="grid h-14 w-16 place-items-center rounded-xl border border-amber-500/30 bg-card text-3xl font-black tabular-nums shadow-inner">
                {unit.value}
              </span>
              <span className="mt-1 text-xs font-bold text-muted">{unit.label}</span>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">أول ما الوقت يخلص، المتصدّر بياخد الجايزة تلقائياً 🎁</p>
    </div>
  );
}
