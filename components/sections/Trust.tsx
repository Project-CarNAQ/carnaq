import { trust, chapters, type PillarStatus } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";

const tagClass: Record<PillarStatus, string> = { Prototype: "tag--prototype", Testnet: "tag--testnet", Planned: "tag--planned" };

export function Trust() {
  const c = chapters[5];
  return (
    <section className="chapter" id={c.id} aria-labelledby="trust-title">
      <Panel stage={9} side="left" className="panel--tall">
        <ChapterLabel n={c.n} name={c.name} />
        <h2 className="h2" id="trust-title">
          <Rich text={trust.title} />
        </h2>
        <p className="lead">{trust.body}</p>
        <ol className="pillars">
          {trust.pillars.map((p, i) => (
            <li className="pillar" key={p.title}>
              <span className="pillar__n">0{i + 1}</span>
              <span className="pillar__body">
                <strong>{p.title}</strong>
                <span className="body">{p.text}</span>
              </span>
              <span className={`tag ${tagClass[p.status]}`}>
                <i aria-hidden="true" />
                {p.status}
              </span>
            </li>
          ))}
        </ol>
        <ul className="tag-legend small">
          {(Object.keys(trust.legend) as PillarStatus[]).map((k) => (
            <li key={k}>
              <span className={`tag ${tagClass[k]}`}>
                <i aria-hidden="true" />
                {k}
              </span>
              {trust.legend[k]}
            </li>
          ))}
        </ul>
      </Panel>
    </section>
  );
}
