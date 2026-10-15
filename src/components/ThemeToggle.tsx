"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.theme = next ? "dark" : "light";
  }

  return (
    <button
      onClick={toggle}
      aria-label="تبديل الوضع الليلي"
      className="rounded-lg p-2 text-muted hover:bg-border transition-colors"
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
