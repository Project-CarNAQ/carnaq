import { faqs } from "@/lib/content";

export function FAQ() {
  return (
    <section className="section light" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <div className="reveal">
          <p className="eyebrow">FAQ</p>
          <h2 className="h2" id="faq-title">
            Questions, answered.
          </h2>
        </div>
        <div className="faq reveal">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                {f.q}
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              <p className="body">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
