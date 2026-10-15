"use client";

import { useEffect } from "react";
import { playClick } from "@/lib/sounds";

/**
 * Global click sounds: any button/link press gets a subtle tick.
 * Sounds respect the browser mute and cost nothing (synthesized).
 */
export function SoundEffects() {
  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("button, a, [role='button'], select, input[type='checkbox'], input[type='radio']")) {
        playClick();
      }
    }
    document.addEventListener("pointerdown", onPointerDown, { capture: true });
    return () => document.removeEventListener("pointerdown", onPointerDown, { capture: true });
  }, []);

  return null;
}
