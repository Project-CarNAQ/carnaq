import { Fragment } from "react";

/** Renders copy where *words in asterisks* are set in the italic display face. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*(.+?)\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <Fragment key={i}>{p}</Fragment>))}
    </>
  );
}

/** "Chapter 03: Introducing CarNAQ" with its rule. */
export function ChapterLabel({ n, name }: { n: string; name: string }) {
  return (
    <p className="chapter-label">
      <span aria-hidden="true" className="chapter-label__rule" />
      Chapter {n}: {name}
    </p>
  );
}

/* A stretch of scroll with no words, where the scene travels on into the next world (through cloud, see worlds.ts). */
export function Flight() {
  return <div className="flight" aria-hidden="true" />;
}

/*
  One screen-tall step of the journey. data-stage tells the 3D scene which stage to show while this panel is in the
  middle of the screen; side says where the words sit (the scene leaves room on that side).
*/
export function Panel({ stage, side = "left", className = "", children }: { stage: number; side?: "left" | "right" | "wide"; className?: string; children: React.ReactNode }) {
  return (
    <div className={`panel panel--${side} ${className}`} data-stage={stage}>
      <div className="wrap panel__wrap">
        <div className="panel__content reveal">{children}</div>
      </div>
    </div>
  );
}
