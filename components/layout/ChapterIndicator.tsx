"use client";

import { useEffect, useState } from "react";
import { chapters } from "@/lib/content";

/*
  Bottom-left: the chapter you're in (opens the chapter menu). Right edge: a thin bar showing how far through the
  journey you are.
*/
export function ChapterIndicator() {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sections = chapters.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let idx = 0;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= mid) idx = i;
      });
      setCurrent(idx);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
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
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const c = chapters[current];
  return (
    <>
      <button className="chapter-pill" type="button" onClick={() => window.dispatchEvent(new Event("carnaq:menu"))} aria-label={`Chapter ${c.n}, ${c.name}. Open the chapter list`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
          <path d="m3 12 9 4.5 9-4.5" />
          <path d="m3 16.5 9 4.5 9-4.5" />
        </svg>
        <span>
          <span className="chapter-pill__n">Chapter {c.n}</span>
          <span className="chapter-pill__name" key={c.id}>
            {c.name}
          </span>
        </span>
      </button>
      <div className="progress" aria-hidden="true">
        <i style={{ transform: `scaleY(${progress})` }} />
      </div>
    </>
  );
}
