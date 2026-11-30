import { steps } from "@/lib/content";
import { Info } from "@/components/ui/Icons";

export function HowItWorks() {
  return (
    <section className="section light" id="how-it-works" aria-labelledby="how-title">
      <div className="wrap">
        <div className="head reveal">
          <p className="eyebrow">{steps.eyebrow}</p>
          <h2 className="h2" id="how-title">
            {steps.title}
          </h2>
        </div>
        <ol className="steps">
          {steps.items.map((s, i) => (
            <li className="step" key={s.title}>
              <span className="step__num">Step 0{i + 1}</span>
              <h3 className="h4">{s.title}</h3>
              <p className="body">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="note body reveal">
          <Info />
          <span>{steps.note}</span>
        </p>
      </div>
    </section>
  );
}
