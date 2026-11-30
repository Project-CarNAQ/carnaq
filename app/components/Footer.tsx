const columns = [
  { title: "Platform", links: [["How it works", "#how"], ["Marketplace", "#marketplace"], ["Contracts", "#contracts"]] },
  { title: "Company", links: [["Safeguards", "#safeguards"], ["Roadmap", "#roadmap"], ["FAQ", "#faq"]] },
  { title: "Legal", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Credits", "/credits"]] },
];

export function Footer({ onHome = true }: { onHome?: boolean }) {
  const base = onHome ? "" : "/";
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/carnaq-logo.png" alt="CarNAQ" width={992} height={251} loading="lazy" />
            <p className="small" style={{ maxWidth: "36ch" }}>
              Shariah-compliant car co-ownership, being built in Pakistan. Own a share of the road.
            </p>
            <a className="btn btn--secondary btn--sm" href={base + "#waitlist"} style={{ justifySelf: "start" }}>
              Join the waitlist
            </a>
          </div>
          {columns.map((c) => (
            <div className="footer__col" key={c.title}>
              <h3>{c.title}</h3>
              <ul>
                {c.links.map(([label, href]) => (
                  <li key={href}>
                    <a href={href.startsWith("#") ? base + href : href}>{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer__bottom">
          <p>© 2026 CarNAQ. In development. Nothing on this site is an offer to invest or financial advice.</p>
          <p>
            Photography from Unsplash and Wikimedia Commons. <a href="/credits">Credits</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
