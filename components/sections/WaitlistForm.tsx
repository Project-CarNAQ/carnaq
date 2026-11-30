"use client";

import { useRef, useState } from "react";
import { interests, waitlistSchema, fieldErrors } from "@/lib/validations";
import { waitlist } from "@/lib/content";
import { Check } from "@/components/ui/Icons";

const cities = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala"];
type Errors = Record<string, string>;
type Done = { name: string; email: string; duplicate: boolean };

/*
  Early-access registration. Validates with the same Zod schema as the server, shows each error under its field,
  blocks double submits while sending, and posts JSON to /api/waitlist.
*/
export function WaitlistForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const sending = useRef(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const input = { ...data, consent: data.consent === "on" };
    const parsed = waitlistSchema.safeParse(input);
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
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...parsed.data, company: data.company ?? "", source: "website" }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; duplicate?: boolean; error?: string; fields?: Errors };
      if (!res.ok || !out.ok) {
        setErrors({ ...(out.fields ?? {}), form: out.error ?? "We couldn't save your registration just now. Please try again in a minute." });
        return;
      }
      setDone({ name: parsed.data.fullName.split(" ")[0], email: parsed.data.email, duplicate: Boolean(out.duplicate) });
    } catch {
      setErrors({ form: "You seem to be offline. Check your connection and try again." });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="done" role="status" aria-live="polite">
        <span className="done__icon">
          <Check />
        </span>
        <h3 className="h3">{done.duplicate ? "You’re already on the list." : `You’re on the list, ${done.name}.`}</h3>
        <p className="body">
          {done.duplicate
            ? `${done.email} is already registered for early access. There’s nothing else you need to do.`
            : `We’ll send product updates and launch announcements to ${done.email}. You can unsubscribe at any time.`}
        </p>
        <p className="small">{waitlist.notInvestment}</p>
      </div>
    );
  }

  const err = (name: string) =>
    errors[name] ? (
      <p className="field__error" id={`wl-${name}-err`}>
        {errors[name]}
      </p>
    ) : null;
  const aria = (name: string) => (errors[name] ? { "aria-invalid": true as const, "aria-describedby": `wl-${name}-err` } : {});

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-label="Join the CarNAQ early access list">
      <div className="form__row">
        <div className="field">
          <label htmlFor="wl-fullName">Full name</label>
          <input className="input" id="wl-fullName" name="fullName" type="text" autoComplete="name" maxLength={80} required {...aria("fullName")} />
          {err("fullName")}
        </div>
        <div className="field">
          <label htmlFor="wl-email">Email address</label>
          <input className="input" id="wl-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} required {...aria("email")} />
          {err("email")}
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="wl-phone">
            Phone <span className="opt">(optional)</span>
          </label>
          <input className="input" id="wl-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} placeholder="+92" {...aria("phone")} />
          {err("phone")}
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

      <div className="field">
        <label htmlFor="wl-interest">
          I’m interested in <span className="opt">(optional)</span>
        </label>
        <select className="input" id="wl-interest" name="interest" defaultValue="">
          <option value="">Choose one</option>
          {interests.map((i) => (
            <option key={i.value} value={i.value}>
              {i.label}
            </option>
          ))}
        </select>
      </div>

      {/* Hidden from people; bots that fill it in are quietly ignored. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="wl-company">Company</label>
        <input id="wl-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="field">
        <label className="consent">
          <input name="consent" type="checkbox" {...aria("consent")} />
          <span>
            By registering, you agree to receive relevant CarNAQ updates. You can unsubscribe at any time. See our{" "}
            <a href="/privacy-policy">Privacy Policy</a>.
          </span>
        </label>
        {err("consent")}
      </div>

      <button className="btn btn--gold btn--block" type="submit" disabled={busy} aria-busy={busy}>
        {busy ? "Joining…" : waitlist.cta}
      </button>
      {errors.form && (
        <p className="form__status" role="alert">
          {errors.form}
        </p>
      )}
      <p className="form__foot">{waitlist.notInvestment} We never ask for CNIC, bank or wallet details here.</p>
    </form>
  );
}
