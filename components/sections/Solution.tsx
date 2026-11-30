import { solution } from "@/lib/content";
import { Car, Blocks, People, Info, ArrowRight } from "@/components/ui/Icons";

const icons = [Car, Blocks, People];

export function Solution() {
  return (
    <section className="section dark" id="solution" aria-labelledby="solution-title">
      <div className="wrap">
        <div className="head head--wide reveal">
          <p className="eyebrow">{solution.eyebrow}</p>
          <h2 className="h2" id="solution-title">
            {solution.title}
          </h2>
          {solution.body.map((p) => (
            <p className="lead" key={p.slice(0, 24)}>
              {p}
            </p>
          ))}
        </div>
        <div className="cards">
          {solution.cards.map((c, i) => {
            const Icon = icons[i];
            return (
              <article className="card reveal" key={c.title}>
                <span className="card__icon">
                  <Icon />
                </span>
                <h3 className="h3">{c.title}</h3>
                <p className="body">{c.text}</p>
              </article>
            );
          })}
        </div>
        <p className="note body reveal">
          <Info />
          <span>{solution.note}</span>
        </p>
        <div className="section-cta reveal">
          <a className="link" href="#how-it-works">
            <span>{solution.cta}</span>
            <ArrowRight />
          </a>
        </div>
      </div>
    </section>
  );
}
