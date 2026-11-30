import Image from "next/image";
import driver from "@/public/photos/driver-dusk.jpg";
import city from "@/public/photos/city-taillights.jpg";
import { models } from "@/lib/content";
import { Check } from "@/components/ui/Icons";

const images = { driver, city };

export function ParticipationModels() {
  return (
    <section className="section dark" id="models" aria-labelledby="models-title">
      <div className="wrap">
        <div className="head head--wide reveal">
          <p className="eyebrow">{models.eyebrow}</p>
          <h2 className="h2" id="models-title">
            {models.title}
          </h2>
          <p>
            <span className="status-pill">
              <i aria-hidden="true" />
              {models.status}
            </span>
          </p>
        </div>
        <div className="models">
          {models.items.map((m) => (
            <article className="model reveal" key={m.title}>
              <div className="model__media">
                <Image src={images[m.image as keyof typeof images]} alt={m.alt} fill sizes="(max-width: 899px) 100vw, 50vw" placeholder="blur" />
              </div>
              <div className="model__body">
                <p className="model__kicker">{m.kicker}</p>
                <h3 className="h3">{m.title}</h3>
                <p className="body">{m.text}</p>
                <ul className="model__points">
                  {m.points.map((p) => (
                    <li key={p}>
                      <Check />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
