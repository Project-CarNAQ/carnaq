"use client";

import { useState } from "react";
import { Check } from "./Icons";

const cities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"];
const roles = [
  { value: "investor", label: "Investor", hint: "Own a share of a car" },
  { value: "owner", label: "Car owner", hint: "List my car" },
  { value: "both", label: "Both", hint: "A bit of each" },
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Errors = Partial<Record<"email" | "consent" | "form", string>>;

/* Posts JSON to /api/waitlist, which forwards the sign-up to the Google Sheet. */
export function WaitlistForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const next: Errors = {};
    if (!EMAIL.test(email)) next.email = "Enter an email address like name@example.com.";
    if (!data.get("consent")) next.consent = "Tick the box so we may email you about the launch.";
    setErrors(next);
    if (next.email) return (form.elements.namedItem("email") as HTMLInputElement).focus();
    if (next.consent) return (form.elements.namedItem("consent") as HTMLInputElement).focus();

    setBusy(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          name: data.get("name"),
          city: data.get("city"),
          role: data.get("role"),
          consent: true,
          company: data.get("company"),
        }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: string };
      if (!res.ok || !out.ok) {
        const field = out.field === "email" || out.field === "consent" ? out.field : "form";
        setErrors({ [field]: out.error ?? "We couldn't add you just now. Please try again in a minute." });
        return;
      }
      setDone(email);
    } catch {
      setErrors({ form: "You seem to be offline. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="done" role="status" aria-live="polite">
        <span className="done__icon">
          <Check />
        </span>
        <h3 className="h3">You&apos;re on the list.</h3>
        <p className="body">
          We&apos;ll write to <strong style={{ color: "var(--white)" }}>{done}</strong> when the CarNAQ pilot opens. Nothing
          before that.
        </p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-label="Join the CarNAQ waitlist">
      <div className="field">
        <label htmlFor="wl-email">Email</label>
        <input
          className="input"
          id="wl-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={254}
          placeholder="you@example.com"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "wl-email-err" : undefined}
          required
        />
        {errors.email && (
          <p className="field__error" id="wl-email-err">
            {errors.email}
          </p>
        )}
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="wl-name">
            Name <span className="opt">(optional)</span>
          </label>
          <input className="input" id="wl-name" name="name" type="text" autoComplete="name" maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="wl-city">
            City <span className="opt">(optional)</span>
          </label>
          <input className="input" id="wl-city" name="city" type="text" list="wl-cities" autoComplete="address-level2" maxLength={60} />
          <datalist id="wl-cities">
            {cities.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </div>

      <fieldset className="field">
        <legend>I&apos;m interested as</legend>
        <div className="segment">
          {roles.map((r, i) => (
            <label key={r.value}>
              <input type="radio" name="role" value={r.value} defaultChecked={i === 0} />
              <b>{r.label}</b>
              <small>{r.hint}</small>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Hidden from people; bots that fill it in are quietly ignored. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="wl-company">Company</label>
        <input id="wl-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field">
        <label className="consent">
          <input
            name="consent"
            type="checkbox"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "wl-consent-err" : undefined}
          />
          <span>Email me about CarNAQ&apos;s pilot and launch. I can unsubscribe at any time.</span>
        </label>
        {errors.consent && (
          <p className="field__error" id="wl-consent-err">
            {errors.consent}
          </p>
        )}
      </div>

      <button className="btn btn--blue btn--block" type="submit" disabled={busy} aria-busy={busy}>
        {busy ? "Joining…" : "Join the waitlist"}
      </button>
      {errors.form && (
        <p className="form__status" role="alert">
          {errors.form}
        </p>
      )}
      <p className="form__foot">
        Your details are never sold or shared. <a href="/privacy">Privacy</a>
      </p>
    </form>
  );
}
