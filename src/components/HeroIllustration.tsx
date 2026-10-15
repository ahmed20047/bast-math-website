/** custom SVG hero illustration: a friendly math blackboard in brand colors */
export function HeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 360" fill="none" className={className} role="img" aria-label="سبورة رياضيات">
      <defs>
        <linearGradient id="board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#134e4a" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
        <linearGradient id="frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>

      {/* floating shapes behind */}
      <circle cx="60" cy="60" r="24" fill="#14b8a6" opacity="0.15" />
      <rect x="440" y="40" width="40" height="40" rx="10" fill="#7c3aed" opacity="0.12" transform="rotate(12 460 60)" />
      <path d="M470 300 l20 -34 20 34 z" fill="#f59e0b" opacity="0.15" />
      <circle cx="40" cy="300" r="6" fill="#14b8a6" opacity="0.3" />
      <text x="90" y="330" fontSize="30" fontWeight="bold" fill="#14b8a6" opacity="0.2" transform="rotate(-8 90 330)">π</text>
      <text x="420" y="120" fontSize="26" fontWeight="bold" fill="#0d9488" opacity="0.2" transform="rotate(10 420 120)">∑</text>

      {/* blackboard */}
      <rect x="90" y="40" width="340" height="230" rx="18" fill="url(#board)" stroke="url(#frame)" strokeWidth="8" />
      {/* chalk tray */}
      <rect x="150" y="278" width="220" height="10" rx="5" fill="#0d9488" />
      <circle cx="185" cy="283" r="5" fill="#ffffff" opacity="0.7" />
      <rect x="205" y="281" width="18" height="5" rx="2.5" fill="#f59e0b" opacity="0.8" />

      {/* chalk content: the lesson */}
      <text x="130" y="95" fontSize="30" fontWeight="bold" fill="#ffffff" opacity="0.95">√ بَسْط</text>
      <text x="130" y="150" fontSize="26" fontWeight="bold" fill="#99f6e4">٢ + ٢ = ٤</text>
      <text x="130" y="195" fontSize="22" fontWeight="bold" fill="#99f6e4" opacity="0.9">٣ × ٧ = ٢١</text>
      {/* a solved check */}
      <circle cx="330" cy="140" r="16" fill="#22c55e" />
      <path d="M323 140 l5 5 9 -11" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* underline flourish */}
      <path d="M128 215 q60 14 130 0" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.85" />

      {/* teacher pointer */}
      <rect x="395" y="120" width="7" height="120" rx="3.5" fill="#f59e0b" transform="rotate(18 398 180)" />

      {/* happy student hand raising from the side */}
      <circle cx="480" cy="215" r="26" fill="#fcd34d" />
      <path d="M468 210 q12 -14 24 0" stroke="#92400e" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="473" cy="208" r="3" fill="#92400e" />
      <circle cx="487" cy="208" r="3" fill="#92400e" />
      <path d="M470 222 q10 8 20 0" stroke="#92400e" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* raised arm */}
      <path d="M480 241 q-4 24 14 34" stroke="#fcd34d" strokeWidth="16" strokeLinecap="round" fill="none" />
    </svg>
  );
}
