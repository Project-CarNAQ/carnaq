import { opportunity, chapters } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";

export function Opportunity() {
  const c = chapters[1];
  return (
    <section className="chapter" id={c.id} aria-labelledby="opportunity-title">
      <Panel stage={1} side="right">
        <ChapterLabel n={c.n} name={c.name} />
        <h2 className="h2" id="opportunity-title">
          <Rich text={opportunity.title} />
        </h2>
        {opportunity.body.map((p) => (
          <p className="lead" key={p.slice(0, 24)}>
            {p}
          </p>
        ))}
        <ol className="points">
          {opportunity.points.map((pt, i) => (
            <li key={pt.title}>
              <span className="points__n">0{i + 1}</span>
              <span>
                <strong>{pt.title}</strong>
                <span className="body">{pt.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="scene-caption">
          <i aria-hidden="true" />
          {opportunity.caption}
        </p>
      </Panel>
    </section>
  );
}
