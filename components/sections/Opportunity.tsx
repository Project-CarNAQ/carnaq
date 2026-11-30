import Image from "next/image";
import highway from "@/public/photos/night-highway.jpg";
import { opportunity } from "@/lib/content";

export function Opportunity() {
  return (
    <section className="section light" id="opportunity" aria-labelledby="opportunity-title">
      <div className="wrap split">
        <div className="split__copy reveal">
          <div className="head">
            <p className="eyebrow">{opportunity.eyebrow}</p>
            <h2 className="h2" id="opportunity-title">
              {opportunity.title}
            </h2>
          </div>
          {opportunity.body.map((p) => (
            <p className="lead" key={p.slice(0, 24)}>
              {p}
            </p>
          ))}
          <ol className="points">
            {opportunity.points.map((pt, i) => (
              <li key={pt.title}>
                <span className="points__num">0{i + 1}</span>
                <div className="points__body">
                  <h3 className="h4">{pt.title}</h3>
                  <p className="body">{pt.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="split__media reveal">
          <Image src={highway} alt="Traffic light trails on a city motorway at night" fill sizes="(max-width: 959px) 100vw, 45vw" placeholder="blur" />
        </div>
      </div>
    </section>
  );
}
