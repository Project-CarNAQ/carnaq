import { site, nav } from "@/lib/site";

export function Footer({ home = true }: { home?: boolean }) {
  const base = home ? "" : "/";
  const company = [
    ["Early Access", base + "#early-access"],
    ["Contact", "/contact"],
    ...(site.contactEmail ? [[site.contactEmail, `mailto:${site.contactEmail}`]] : []),
    ...(site.instagram ? [["Instagram", site.instagram]] : []),
    ...(site.linkedin ? [["LinkedIn", site.linkedin]] : []),
  ];
  const columns = [
    { title: "Explore", links: nav.map((l) => [l.label, base + l.href]) },
    { title: "Company", links: company },
    { title: "Legal", links: [["Privacy Policy", "/privacy-policy"], ["Terms", "/terms"], ["Credits", "/credits"]] },
  ];

  return (
    <footer className="footer dark">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/carnaq-logo.png" alt="CarNAQ" width={992} height={251} loading="lazy" />
            <p className="footer__tagline">{site.tagline}</p>
            <p className="small" style={{ maxWidth: "40ch" }}>
              A Shariah-conscious approach to shared vehicle ownership, in development in Pakistan.
            </p>
          </div>
          {columns.map((c) => (
            <div className="footer__col" key={c.title}>
              <h3>{c.title}</h3>
              <ul>
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer__legal">
          <p className="footer__disclaimer">{site.disclaimer}</p>
          <div className="footer__bottom">
            <p>© 2026 CarNAQ. All rights reserved.</p>
            <p>
              Photography from Unsplash and Wikimedia Commons. <a href="/credits">Credits</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
