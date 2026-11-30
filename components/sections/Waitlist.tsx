import { waitlist, chapters } from "@/lib/content";
import { ChapterLabel, Panel, Rich } from "@/components/ui/Rich";
import { WaitlistForm } from "./WaitlistForm";
import { Check } from "@/components/ui/Icons";

export function Waitlist() {
  const c = chapters[8];
  return (
    <section className="chapter" id={c.id} aria-labelledby="early-access-title">
      <Panel stage={12} side="right" className="panel--tall">
        <ChapterLabel n={c.n} name={c.name} />
        <h2 className="h2" id="early-access-title">
          <Rich text={waitlist.title} />
        </h2>
        <p className="lead">{waitlist.body}</p>
        <ul className="join-points">
          {waitlist.points.map((t) => (
            <li key={t}>
              <Check />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <WaitlistForm />
      </Panel>
    </section>
  );
}
