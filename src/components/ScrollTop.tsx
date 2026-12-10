"use client";

import { useEffect, useState } from "react";

// Appears after scrolling ~2 screens; RTL arrow points the reading direction.
export function ScrollTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(scrollY > innerHeight * 2);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="الرجوع لأعلى"
      className={`fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-border bg-card text-xl text-primary shadow-xl transition-all hover:scale-110 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      ↑
    </button>
  );
}
