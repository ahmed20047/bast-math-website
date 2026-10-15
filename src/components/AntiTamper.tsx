"use client";

import { useEffect, useState } from "react";

/**
 * Anti-tamper deterrent for kids poking at the site:
 * - big styled console warning
 * - detects DevTools opening → warning banner
 * - watches the watermark overlay: if someone deletes it → full-screen warning
 * (this is a deterrent + trace, not real security — the server is what enforces access)
 */
export function AntiTamper() {
  const [tampering, setTampering] = useState(false);

  useEffect(() => {
    // 1) console warning
    console.log(
      "%c⚠️ ممنوع التعديل! %c\nأي تعديل على عناصر الموقع أو كوده ممنوع ومنتشر.\nكل فيديو محمي بعلامة مائية باسم صاحب الحساب ورقمه — أي تسريب بيتكشف ويُتخذ إجراء.\nالمحاولات بتتسجل 🚫",
      "color:#dc2626;font-size:22px;font-weight:bold;",
      "color:#f59e0b;font-size:13px;"
    );

    // 2) DevTools open detection (window-size heuristic)
    let devtoolsSeen = false;
    function checkDevtools() {
      const wide = window.outerWidth - window.innerWidth > 180;
      const tall = window.outerHeight - window.innerHeight > 180;
      if ((wide || tall) && !devtoolsSeen) {
        devtoolsSeen = true;
        setTampering(true);
        console.log("%c🚫 قفل أدوات المطور — ممنوع التعديل!", "color:#dc2626;font-size:16px;font-weight:bold;");
      }
    }
    const resize = () => checkDevtools();
    window.addEventListener("resize", resize);
    checkDevtools();

    // 3) watermark removal detection
    const observer = new MutationObserver(() => {
      if (document.querySelector("[data-watermark]")) return;
      const player = document.querySelector("[data-player]");
      if (player && !document.querySelector("[data-tamper-warning]")) {
        setTampering(true);
        console.log("%c🚫 علامة المائية اتمسحت — المحاولة مسجلة!", "color:#dc2626;font-size:16px;font-weight:bold;");
        // re-add a warning layer so the cheating attempt fails visually
        const warn = document.createElement("div");
        warn.dataset.tamperWarning = "1";
        warn.style.cssText =
          "position:absolute;inset:0;z-index:20;display:grid;place-items:center;background:rgba(220,38,38,.35);color:#fff;font-weight:bold;font-size:20px;text-align:center;padding:16px;pointer-events:none;";
        warn.textContent = "🚫 ممنوع التعديل — اسمك ورقمك مسجلين على الحساب ده";
        player.appendChild(warn);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("resize", resize);
      observer.disconnect();
    };
  }, []);

  if (!tampering) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[100] bg-red-600 py-2 text-center text-sm font-black text-white shadow-lg">
      🚫 ممنوع التعديل على عناصر الموقع — اسمك ورقمك مسجلين على الحساب، وأي تسريب بيتكشف
    </div>
  );
}
