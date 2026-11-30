import { models, chapters } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";

const DOTS = ["#C5A15B", "#F5F2EB", "#9EB8DB", "#7087AD"];

/* Two screens: the tokens split between owner and investors (Musharakah), then flow back to the owner (buyback). */
export function ParticipationModels() {
  const c = chapters[4];
  return (
    <section className="chapter" id={c.id} aria-labelledby="models-title">
      {models.items.map((m, i) => (
        <Panel stage={7 + i} side="left" key={m.kicker}>
          {i === 0 && (
            <>
              <ChapterLabel n={c.n} name={c.name} />
              <h2 className="h2" id="models-title">
                <Rich text={models.title} />
              </h2>
              <p className="status-pill">
                <i aria-hidden="true" />
                {models.status}
              </p>
            </>
          )}
          <article className="model glass-card">
            <p className="model__kicker">{m.kicker}</p>
            <h3 className="h3">
              <Rich text={m.title} />
            </h3>
            <p className="body">{m.text}</p>
            <ul className="legend" aria-label="Tokens held in this illustration">
              {models.owners.map((o, k) => (
                <li key={o}>
                  <i style={{ background: DOTS[k] }} aria-hidden="true" />
                  <span>{o}</span>
                  <b>{m.split[k]} tokens</b>
                </li>
              ))}
            </ul>
            <p className="small">{models.legendNote}</p>
          </article>
        </Panel>
      ))}
    </section>
  );
}
