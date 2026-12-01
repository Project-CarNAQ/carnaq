"use client";

import { useEffect } from "react";

/*
  Words come into focus as their panel reaches the middle of the screen and soften away as it leaves, like a camera
  pulling focus. Sets --focus (0 to 1, used for opacity) and --blur on every .panel. The blur is dropped entirely once
  the words are sharp, so frosted-glass cards keep blurring the scene behind them. Renders nothing.
*/
export function ScrollFocus() {
  useEffect(() => {
    const panels = Array.from(document.querySelectorAll<HTMLElement>(".panel"));
    if (!panels.length) return;
    const phone = matchMedia("(max-width: 767px)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const smooth = (a: number, b: number, x: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const update = () => {
      raf = 0;
      const H = window.innerHeight;
      // on phones the words sit in the lower half, under the scene
      const line = H * (phone.matches ? 0.66 : 0.5);
      for (const p of panels) {
        const content = p.querySelector<HTMLElement>(".panel__content") ?? p;
        const r = content.getBoundingClientRect();
        if (r.bottom < -H || r.top > 2 * H) continue;
        const d = Math.abs(r.top + r.height / 2 - line) / H;
        // content taller than the screen stays sharp while any of it is being read
        const slack = Math.max(0, (r.height - H * 0.55) / H / 2);
        const focus = 1 - smooth(0.3 + slack, 0.62 + slack, d);
        p.style.setProperty("--focus", focus.toFixed(3));
        const blur = phone.matches || still.matches || focus > 0.995 ? "none" : `blur(${((1 - focus) * 10).toFixed(1)}px)`;
        p.style.setProperty("--blur", blur);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
