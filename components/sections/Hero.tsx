import Image from "next/image";
import heroImg from "@/public/photos/hero-silhouette.jpg";
import { hero } from "@/lib/content";

export function Hero() {
  return (
    <section className="hero dark" id="top" aria-labelledby="hero-title">
      <div className="hero__media">
        <Image src={heroImg} alt="" fill sizes="(max-width: 959px) 100vw, 72vw" placeholder="blur" loading="eager" fetchPriority="high" />
      </div>
      <div className="hero__glow" aria-hidden="true" />
      <div className="wrap hero__body">
        <div className="hero__copy">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="display" id="hero-title">
            {hero.title}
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
          <p className="hero__micro">{hero.micro}</p>
        </div>
      </div>
      <div className="wrap">
        <dl className="hero__facts">
          {hero.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
