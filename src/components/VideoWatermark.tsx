"use client";

const CHIPS = [
  { id: 0, style: { top: "8%", right: "5%", animation: "wm-drift-0 21s linear infinite, wm-pulse 7s ease-in-out infinite" } },
  { id: 1, style: { top: "45%", right: "40%", animation: "wm-drift-1 26s linear infinite, wm-pulse 9s ease-in-out infinite" } },
  { id: 2, style: { top: "70%", right: "15%", animation: "wm-drift-2 24s linear infinite, wm-pulse 8s ease-in-out infinite" } },
  { id: 3, style: { top: "25%", right: "60%", animation: "wm-drift-3 29s linear infinite, wm-pulse 10s ease-in-out infinite" } },
];

/**
 * Moving name+phone overlay above the YouTube iframe.
 * pointer-events-none keeps player controls clickable; the drift makes
 * sure any screen crop or recording shows the watermark somewhere.
 */
export function VideoWatermark({ text }: { text: string }) {
  return (
    <div data-watermark="1" className="pointer-events-none absolute inset-0 z-10 select-none" aria-hidden>
      {CHIPS.map((chip) => (
        <span
          key={chip.id}
          className="absolute whitespace-nowrap text-sm font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
          style={chip.style}
        >
          {text}
        </span>
      ))}
    </div>
  );
}
