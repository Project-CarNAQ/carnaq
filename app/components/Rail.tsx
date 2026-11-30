"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Chevron, ChevronLeft } from "./Icons";

/*
  A section heading with previous/next buttons on its right, over a horizontal row of cards that scrolls natively
  (touch, trackpad, shift-wheel, keyboard).
*/
export function Rail({ label, head, children }: { label: string; head: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    el?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <>
      <div className="head head--split reveal">
        <div className="head">{head}</div>
        <div className="rail__controls">
          <button className="rail__btn" type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous listings">
            <ChevronLeft />
          </button>
          <button className="rail__btn" type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Next listings">
            <Chevron />
          </button>
        </div>
      </div>
      <div className="rail" ref={ref} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
    </>
  );
}
