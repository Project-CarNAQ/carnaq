import Image from "next/image";
import workshop from "@/public/photos/workshop.jpg";
import { trust, type PillarStatus } from "@/lib/content";

const tagClass: Record<PillarStatus, string> = { Prototype: "tag--prototype", Testnet: "tag--testnet", Planned: "tag--planned" };

export function Trust() {
  return (
    <section className="section light" id="trust" aria-labelledby="trust-title">
      <div className="wrap split split--media-left">
        <div className="split__copy">
          <div className="head reveal">
            <p className="eyebrow">{trust.eyebrow}</p>
            <h2 className="h2" id="trust-title">
              {trust.title}
            </h2>
            <p className="lead">{trust.body}</p>
          </div>
          <ol className="pillars">
            {trust.pillars.map((p, i) => (
              <li className="pillar reveal" key={p.title}>
                <span className="pillar__num">0{i + 1}</span>
                <div className="pillar__body">
                  <h3 className="h4">{p.title}</h3>
                  <p className="body">{p.text}</p>
                </div>
                <span className={`tag ${tagClass[p.status]}`}>
                  <i aria-hidden="true" />
                  {p.status}
                </span>
              </li>
            ))}
          </ol>
          <p className="legend small reveal">
            {(Object.keys(trust.legend) as PillarStatus[]).map((k) => (
              <span key={k}>
                <span className={`tag ${tagClass[k]}`}>
                  <i aria-hidden="true" />
                  {k}
                </span>
                {trust.legend[k]}
              </span>
            ))}
          </p>
        </div>
        <div className="split__media reveal">
          <Image src={workshop} alt="A car being inspected in a dimly lit workshop" fill sizes="(max-width: 959px) 100vw, 45vw" placeholder="blur" />
        </div>
      </div>
    </section>
  );
}
