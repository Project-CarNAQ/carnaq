import { faqs } from "@/lib/content";

export function FAQ() {
  return (
    <section className="chapter chapter--faq" id="faq" aria-labelledby="faq-title" data-stage={13}>
      <div className="wrap faq-grid">
        <div>
          <p className="chapter-label">
            <span aria-hidden="true" className="chapter-label__rule" />
            Questions
          </p>
          <h2 className="h2" id="faq-title">
            Questions, <em>answered.</em>
          </h2>
        </div>
        <div className="faq">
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
