"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#marketplace", label: "Marketplace" },
  { href: "#contracts", label: "Contracts" },
  { href: "#safeguards", label: "Safeguards" },
  { href: "#faq", label: "FAQ" },
];

/* Transparent over the hero, solid black once the page scrolls. Below 900px the links fold into a full-screen sheet. */
export function Nav({ home = "#top" }: { home?: string }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const base = home === "#top" ? "" : "/";

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav${solid || home !== "#top" ? " is-solid" : ""}${open ? " is-open" : ""}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="wrap nav__bar">
        <a className="nav__logo" href={home} aria-label="CarNAQ home" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/carnaq-logo.png" alt="CarNAQ" width={992} height={251} />
        </a>
        <nav className="nav__links" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} href={base + l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="btn btn--primary btn--sm nav__cta" href={base + "#waitlist"}>
          Join the waitlist
        </a>
        <button
          className="nav__toggle"
          type="button"
          aria-expanded={open}
          aria-controls="nav-sheet"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
      <div className="nav__sheet" id="nav-sheet" hidden={!open}>
        {links.map((l) => (
          <a key={l.href} href={base + l.href} onClick={close}>
            {l.label}
          </a>
        ))}
        <a className="btn btn--primary" href={base + "#waitlist"} onClick={close}>
          Join the waitlist
        </a>
      </div>
    </header>
  );
}
