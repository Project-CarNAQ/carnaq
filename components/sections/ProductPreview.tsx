"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { preview } from "@/lib/content";
import { Info } from "@/components/ui/Icons";

/* Real screenshots from the CarNAQ prototype in a browser frame, switched by tabs (arrow keys move between tabs). */
export function ProductPreview() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + preview.screens.length) % preview.screens.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="section dark" id="preview" aria-labelledby="preview-title">
      <div className="wrap">
        <div className="head head--wide reveal">
          <p className="eyebrow">{preview.eyebrow}</p>
          <h2 className="h2" id="preview-title">
            {preview.title}
          </h2>
          <p className="lead">{preview.body}</p>
        </div>

        <div className="reveal">
          <div className="preview__tabs" role="tablist" aria-label="Prototype screens">
            {preview.screens.map((s, i) => (
              <button
                key={s.key}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                className="preview__tab"
                type="button"
                role="tab"
                id={`tab-${s.key}`}
                aria-selected={active === i}
                aria-controls={`panel-${s.key}`}
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {s.tab}
              </button>
            ))}
          </div>

          {preview.screens.map((s, i) => (
            <div key={s.key} className="preview__panel" role="tabpanel" id={`panel-${s.key}`} aria-labelledby={`tab-${s.key}`} hidden={active !== i}>
              <figure>
                <div className="preview__frame">
                  <div className="preview__chrome" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span>CarNAQ prototype · sample data</span>
                  </div>
                  <div className="preview__stage">
                    <Image src={s.src} alt={`CarNAQ prototype: ${s.tab.toLowerCase()} screen`} fill sizes="(max-width: 1440px) 100vw, 1280px" />
                  </div>
                </div>
                <figcaption className="preview__caption">
                  <p className="body">{s.caption}</p>
                  <a className="btn btn--gold" href="#early-access">
                    {preview.cta}
                  </a>
                </figcaption>
              </figure>
            </div>
          ))}

          <p className="preview__note small" style={{ display: "flex", gap: 10 }}>
            <Info className="preview__note-icon" />
            <span>{preview.note}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
