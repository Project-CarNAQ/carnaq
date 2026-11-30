"use client";

import { useEffect, useState } from "react";
import { nav } from "@/lib/site";

/*
  Transparent over the hero, solid navy once the page scrolls (always solid on inner pages). Below 960px the links
  fold into a full-screen sheet that closes on Escape or on any link.
*/
export function Navbar({ home = true }: { home?: boolean }) {
  const [solid, setSolid] = useState(!home);
  const [open, setOpen] = useState(false);
  const base = home ? "" : "/";

  useEffect(() => {
    if (!home) return;
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [home]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`nav${solid ? " is-solid" : ""}${open ? " is-open" : ""}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="wrap nav__bar">
        <a className="nav__logo" href={home ? "#top" : "/"} aria-label="CarNAQ home" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/carnaq-logo.png" alt="CarNAQ" width={992} height={251} />
        </a>
        <nav className="nav__links" aria-label="Main">
          {nav.map((l) => (
            <a key={l.href} href={base + l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="btn btn--gold btn--sm nav__cta" href={base + "#early-access"}>
          Join Early Access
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
        {nav.map((l) => (
          <a key={l.href} href={base + l.href} onClick={close}>
            {l.label}
          </a>
        ))}
        <a className="btn btn--gold btn--block" href={base + "#early-access"} onClick={close}>
          Join the Early Access List
        </a>
      </div>
    </header>
  );
}
