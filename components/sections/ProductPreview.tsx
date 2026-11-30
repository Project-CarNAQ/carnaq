"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { preview, chapters } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";
import { Info } from "@/components/ui/Icons";

/* Real prototype screens in a tilted 3D frame that straightens under the pointer, switched by tabs. */
export function ProductPreview() {
  const c = chapters[6];
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const frame = useRef<HTMLDivElement>(null);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + preview.screens.length) % preview.screens.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const onMove = (e: React.PointerEvent) => {
    const el = frame.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
  };
  const onLeave = () => {
    frame.current?.style.removeProperty("--rx");
    frame.current?.style.removeProperty("--ry");
  };

  const s = preview.screens[active];
  return (
    <section className="chapter" id={c.id} aria-labelledby="preview-title">
      <Panel stage={10} side="wide" className="panel--tall">
        <div className="preview__head">
          <ChapterLabel n={c.n} name={c.name} />
          <h2 className="h2" id="preview-title">
            <Rich text={preview.title} />
          </h2>
          <p className="lead">{preview.body}</p>
        </div>

        <div className="preview__tabs" role="tablist" aria-label="Prototype screens">
          {preview.screens.map((sc, i) => (
            <button
              key={sc.key}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              className="preview__tab"
              type="button"
              role="tab"
              id={`tab-${sc.key}`}
              aria-selected={active === i}
              aria-controls="preview-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {sc.tab}
            </button>
          ))}
        </div>

        <div className="preview__stage" onPointerMove={onMove} onPointerLeave={onLeave}>
          <figure className="preview__frame" ref={frame} role="tabpanel" id="preview-panel" aria-labelledby={`tab-${s.key}`}>
            <div className="preview__chrome" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>CarNAQ prototype · sample data</span>
            </div>
            <div className="preview__screen">
              {preview.screens.map((sc, i) => (
                <Image
                  key={sc.key}
                  src={sc.src}
                  alt={`CarNAQ prototype: ${sc.tab.toLowerCase()} screen`}
                  fill
                  sizes="(max-width: 1100px) 100vw, 1100px"
                  className={i === active ? "is-on" : ""}
                  aria-hidden={i !== active}
                />
              ))}
            </div>
          </figure>
        </div>
        <div className="preview__foot">
          <p className="body">{s.caption}</p>
          <a className="btn btn--gold" href="#early-access">
            {preview.cta}
          </a>
        </div>
        <p className="note">
          <Info />
          <span>{preview.note}</span>
        </p>
      </Panel>
    </section>
  );
}
