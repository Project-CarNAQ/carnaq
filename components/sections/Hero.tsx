import { hero, chapters } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";

export function Hero() {
  const c = chapters[0];
  return (
    <section className="chapter chapter--hero" id={c.id} aria-labelledby="hero-title">
      <Panel stage={0} side="left" className="panel--hero">
        <ChapterLabel n={c.n} name={c.name} />
        <h1 className="display" id="hero-title">
          <Rich text={hero.title} />
        </h1>
        <p className="hero__sub">{hero.subtitle}</p>
        <p className="lead">{hero.body}</p>
        <div className="btn-row">
          <a className="btn btn--gold" href="#early-access">
            Join the Early Access List
          </a>
          <a className="btn btn--ghost" href="#how-it-works">
            Explore How It Works
          </a>
        </div>
        <p className="micro">{hero.micro}</p>
      </Panel>
      <div className="wrap hero__foot">
        <dl className="facts">
          {hero.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="scroll-cue" aria-hidden="true">
          <span>{hero.scroll}</span>
          <i />
        </p>
      </div>
    </section>
  );
}
