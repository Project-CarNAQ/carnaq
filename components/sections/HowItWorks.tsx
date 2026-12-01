import { Fragment } from "react";
import { steps, chapters } from "@/lib/content";
import { ChapterLabel, Flight, Panel, Rich } from "@/components/ui/Rich";
import { Info } from "@/components/ui/Icons";

/*
  Four screens, one per step: the car is scanned, valued, broken into 100 tokens, then shared out. Between valuing
  and tokenizing the scene flies through cloud into the next world.
*/
export function HowItWorks() {
  const c = chapters[3];
  return (
    <section className="chapter" id={c.id} aria-labelledby="how-title">
      {steps.items.map((s, i) => (
        <Fragment key={s.title}>
          {i === 2 && <Flight />}
          <Panel stage={3 + i} side="left">
            {i === 0 && (
              <>
                <ChapterLabel n={c.n} name={c.name} />
                <h2 className="h2" id="how-title">
                  <Rich text={steps.title} />
                </h2>
              </>
            )}
            <article className="step">
              <p className="step__n">{s.n}</p>
              <h3 className="h3">{s.title}</h3>
              <p className="lead">{s.text}</p>
              <ol className="step__dots" aria-label={`Step ${i + 1} of ${steps.items.length}`}>
                {steps.items.map((_, k) => (
                  <li key={k} className={k === i ? "is-on" : k < i ? "is-done" : ""} />
                ))}
              </ol>
            </article>
            {i === steps.items.length - 1 && (
              <p className="note">
                <Info />
                <span>{steps.note}</span>
              </p>
            )}
          </Panel>
        </Fragment>
      ))}
    </section>
  );
}
