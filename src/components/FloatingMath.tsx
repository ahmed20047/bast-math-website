const SYMBOLS = [
  { char: "√", style: { top: "12%", right: "8%", fontSize: "3rem", animation: "drift 11s ease-in-out infinite, float 5s ease-in-out infinite", animationDelay: "0s" } },
  { char: "π", style: { top: "55%", right: "15%", fontSize: "2.4rem", animation: "drift 14s ease-in-out infinite, float 6s ease-in-out infinite", animationDelay: "1.2s" } },
  { char: "÷", style: { top: "20%", left: "10%", fontSize: "2.8rem", animation: "drift 13s ease-in-out infinite, float 4.5s ease-in-out infinite", animationDelay: "0.6s" } },
  { char: "×", style: { top: "60%", left: "6%", fontSize: "2.2rem", animation: "drift 16s ease-in-out infinite, float 5.5s ease-in-out infinite", animationDelay: "2s" } },
  { char: "∑", style: { top: "35%", right: "30%", fontSize: "2rem", animation: "drift 15s ease-in-out infinite, float 7s ease-in-out infinite", animationDelay: "0.3s" } },
  { char: "½", style: { top: "8%", left: "35%", fontSize: "2.6rem", animation: "drift 12s ease-in-out infinite, float 6.5s ease-in-out infinite", animationDelay: "1.7s" } },
  { char: "%", style: { top: "70%", right: "40%", fontSize: "2.4rem", animation: "drift 17s ease-in-out infinite, float 5s ease-in-out infinite", animationDelay: "0.9s" } },
  { char: "=", style: { top: "75%", left: "25%", fontSize: "2.2rem", animation: "drift 14s ease-in-out infinite, float 6s ease-in-out infinite", animationDelay: "2.4s" } },
];

/** playful math symbols drifting behind the hero — decorative only */
export function FloatingMath() {
  return (
    <div className="pointer-events-none absolute inset-0 select-none overflow-hidden" aria-hidden>
      {SYMBOLS.map((symbol, i) => (
        <span
          key={i}
          className="absolute font-black text-primary/10 dark:text-primary/15"
          style={symbol.style}
        >
          {symbol.char}
        </span>
      ))}
    </div>
  );
}
