import { solution, chapters } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";
import { Car, Blocks, People, Info } from "@/components/ui/Icons";

const icons = [Car, Blocks, People];

export function Solution() {
  const c = chapters[2];
  return (
    <section className="chapter" id={c.id} aria-labelledby="solution-title">
      <Panel stage={2} side="left">
        <ChapterLabel n={c.n} name={c.name} />
        <h2 className="h2" id="solution-title">
          <Rich text={solution.title} />
        </h2>
        {solution.body.map((p) => (
          <p className="lead" key={p.slice(0, 24)}>
            {p}
          </p>
        ))}
        <div className="glass-cards">
          {solution.cards.map((card, i) => {
            const Icon = icons[i];
            return (
              <article className="glass-card" key={card.title}>
                <Icon />
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </article>
            );
          })}
        </div>
        <p className="note">
          <Info />
          <span>{solution.note}</span>
        </p>
      </Panel>
    </section>
  );
}
