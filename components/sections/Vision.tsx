import { vision, chapters } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";

export function Vision() {
  const c = chapters[7];
  return (
    <section className="chapter" id={c.id} aria-labelledby="vision-title">
      <Panel stage={11} side="left">
        <ChapterLabel n={c.n} name={c.name} />
        <h2 className="h2" id="vision-title">
          <Rich text={vision.title} />
        </h2>
        {vision.body.map((p) => (
          <p className="lead" key={p.slice(0, 24)}>
            {p}
          </p>
        ))}
        <p className="closing">
          <Rich text={vision.closing} />
        </p>
      </Panel>
    </section>
  );
}
