import { waitlist } from "@/lib/content";
import { WaitlistForm } from "./WaitlistForm";
import { Check } from "@/components/ui/Icons";

export function Waitlist() {
  return (
    <section className="section dark" id="early-access" aria-labelledby="early-access-title">
      <div className="wrap join__grid">
        <div className="join__copy reveal">
          <div className="head">
            <p className="eyebrow">{waitlist.eyebrow}</p>
            <h2 className="h2" id="early-access-title">
              {waitlist.title}
            </h2>
            <p className="lead">{waitlist.body}</p>
          </div>
          <ul className="join__points">
            {["Product updates as we build", "Launch announcements before anyone else", "Invitations to the early rollout"].map((t) => (
              <li key={t}>
                <Check />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="small">{waitlist.support}</p>
        </div>
        <div className="reveal">
          <WaitlistForm />
        </div>
      </div>
    </section>
  );
}
