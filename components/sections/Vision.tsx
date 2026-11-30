import Image from "next/image";
import road from "@/public/photos/mountain-road.jpg";
import { vision } from "@/lib/content";

export function Vision() {
  return (
    <section className="band dark" id="vision" aria-labelledby="vision-title">
      <div className="band__media">
        <Image src={road} alt="A lorry on a mountain road winding into a valley" fill sizes="100vw" placeholder="blur" />
      </div>
      <div className="wrap">
        <div className="band__copy reveal">
          <p className="eyebrow">{vision.eyebrow}</p>
          <h2 className="h2" id="vision-title">
            {vision.title}
          </h2>
          {vision.body.map((p) => (
            <p className="body" key={p.slice(0, 24)}>
              {p}
            </p>
          ))}
          <p className="band__closing">{vision.closing}</p>
        </div>
      </div>
    </section>
  );
}
