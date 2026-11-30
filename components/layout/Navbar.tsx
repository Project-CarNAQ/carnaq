"use client";

import { useEffect, useState } from "react";
import { chapters } from "@/lib/content";

/*
  Fixed bar: the logo on the left; on the right, always visible at every width, the Join the waitlist button and the
  menu button. The menu is a full-screen list of the journey's chapters. Other components open it by dispatching
  window event "carnaq:menu".
*/
export function Navbar({ home = true }: { home?: boolean }) {
  const [open, setOpen] = useState(false);
  const base = home ? "" : "/";

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("carnaq:menu", onOpen);
    return () => window.removeEventListener("carnaq:menu", onOpen);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="nav">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <a className="nav__logo" href={home ? "#top" : "/"} aria-label="CarNAQ home" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/carnaq-logo.png" alt="CarNAQ" width={992} height={251} />
        </a>
        <div className="nav__group">
          <a className="btn btn--gold btn--nav" href={base + "#early-access"} onClick={close}>
            Join the waitlist
          </a>
          <button
            className={`nav__menu${open ? " is-open" : ""}`}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className="menu" id="site-menu" hidden={!open}>
        <div className="menu__inner">
          <p className="chapter-label">
            <span aria-hidden="true" className="chapter-label__rule" />
            The journey
          </p>
          <ol className="menu__chapters">
            {chapters.map((c) => (
              <li key={c.id}>
                <a href={`${base}#${c.id}`} onClick={close}>
                  <span className="menu__n">Chapter {c.n}</span>
                  <span className="menu__name">{c.name}</span>
                </a>
              </li>
            ))}
          </ol>
          <ul className="menu__links">
            <li>
              <a href={base + "#faq"} onClick={close}>
                FAQ
              </a>
            </li>
            <li>
              <a href="/contact" onClick={close}>
                Contact
              </a>
            </li>
            <li>
              <a href="/privacy-policy" onClick={close}>
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="/terms" onClick={close}>
                Terms
              </a>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
