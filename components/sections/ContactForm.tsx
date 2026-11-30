"use client";

import { useRef, useState } from "react";
import { contactSchema, fieldErrors } from "@/lib/validations";
import { Check } from "@/components/ui/Icons";

type Errors = Record<string, string>;

/* A short message form for /contact; posts JSON to /api/contact. */
export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const sending = useRef(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      (form.elements.namedItem(Object.keys(errs)[0]) as HTMLElement | null)?.focus();
      return;
    }
    setErrors({});
    sending.current = true;
    setBusy(true);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...parsed.data, company: data.company ?? "" }) });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Errors };
      if (!res.ok || !out.ok) {
        setErrors({ ...(out.fields ?? {}), form: out.error ?? "We couldn't send your message just now. Please try again in a minute." });
        return;
      }
      setSent(true);
    } catch {
      setErrors({ form: "You seem to be offline. Check your connection and try again." });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="done" role="status" aria-live="polite">
        <span className="done__icon">
          <Check />
        </span>
        <h2 className="h3">Thank you. Your message is with us.</h2>
        <p className="body">We read every message and reply by email.</p>
      </div>
    );
  }

  const aria = (name: string) => (errors[name] ? { "aria-invalid": true as const, "aria-describedby": `ct-${name}-err` } : {});
  const err = (name: string) => (errors[name] ? <p className="field__error" id={`ct-${name}-err`}>{errors[name]}</p> : null);

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-label="Contact CarNAQ">
      <div className="form__row">
        <div className="field">
          <label htmlFor="ct-name">Name</label>
          <input className="input" id="ct-name" name="name" type="text" autoComplete="name" maxLength={80} {...aria("name")} />
          {err("name")}
        </div>
        <div className="field">
          <label htmlFor="ct-email">Email address</label>
          <input className="input" id="ct-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} {...aria("email")} />
          {err("email")}
        </div>
      </div>
      <div className="field">
        <label htmlFor="ct-message">Message</label>
        <textarea className="input" id="ct-message" name="message" maxLength={2000} {...aria("message")} />
        {err("message")}
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="ct-company">Company</label>
        <input id="ct-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn btn--gold btn--block" type="submit" disabled={busy} aria-busy={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
      {errors.form && (
        <p className="form__status" role="alert">
          {errors.form}
        </p>
      )}
      <p className="form__foot">
        We use your details only to reply to you. See our <a href="/privacy-policy">Privacy Policy</a>.
      </p>
    </form>
  );
}
