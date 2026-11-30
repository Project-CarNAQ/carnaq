/*
  POST /api/waitlist: saves one waitlist sign-up.

  The page's form (system.js) posts it as multipart form data; JSON works too. Valid sign-ups are forwarded,
  server-side, to a Google Apps Script web app that appends a row to the waitlist sheet
  (google-apps-script/Code.gs). The script's URL and shared secret never reach the browser.

  Env: GOOGLE_SHEETS_WEBHOOK_URL, WAITLIST_SECRET. With neither set in development, the sign-up is logged and
  accepted, so the form can be tried locally.
*/

const ROLES = new Set(["investor", "owner", "both"]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Fields = Record<string, unknown>;

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status });
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

async function readBody(request: Request): Promise<Fields | null> {
  const type = request.headers.get("content-type") ?? "";
  try {
    if (type.includes("application/json")) return (await request.json()) as Fields;
    if (type.includes("multipart/form-data") || type.includes("application/x-www-form-urlencoded")) {
      return Object.fromEntries((await request.formData()).entries());
    }
  } catch {
    return null;
  }
  return null;
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return reply(400, { ok: false, error: "The form couldn't be read. Refresh the page and try again." });

  // People never see this field; bots fill it in. Answer as if it worked.
  if (text(body.company, 200)) return reply(200, { ok: true });

  const email = text(body.email, 254).toLowerCase();
  const name = text(body.name, 80);
  const city = text(body.city, 60);
  const role = text(body.role, 20) || "investor";
  const consent = body.consent === true || body.consent === "yes" || body.consent === "on";

  if (!EMAIL.test(email)) return reply(422, { ok: false, field: "email", error: "Enter a valid email address." });
  if (!ROLES.has(role)) return reply(422, { ok: false, field: "role", error: "Choose how you're interested in CarNAQ." });
  if (!consent) return reply(422, { ok: false, field: "consent", error: "Tick the box so we may email you." });

  const signup = { email, name, city, role, consent_at: new Date().toISOString(), source: "carnaq-waitlist-site" };

  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const secret = process.env.WAITLIST_SECRET;
  if (!url || !secret) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[waitlist] dev sign-up (no sheet configured):", signup);
      return reply(200, { ok: true, dev: true });
    }
    console.error("[waitlist] GOOGLE_SHEETS_WEBHOOK_URL or WAITLIST_SECRET is not set");
    return reply(500, { ok: false, error: "Something went wrong on our side. Please try again in a minute." });
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      // Apps Script reads the raw body from e.postData.contents; text/plain avoids a CORS preflight on its side.
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, ...signup }),
      redirect: "follow",
      cache: "no-store",
    });
    const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || !out.ok) {
      console.error("[waitlist] sheet refused the sign-up", res.status, out.error);
      return reply(502, { ok: false, error: "We couldn't add you just now. Please try again in a minute." });
    }
  } catch (err) {
    console.error("[waitlist] sheet request failed", err);
    return reply(502, { ok: false, error: "We couldn't add you just now. Please try again in a minute." });
  }

  // Signing up twice is fine: the sheet keeps the first row and we answer the same way.
  return reply(200, { ok: true });
}

export function GET() {
  return reply(405, { ok: false, error: "Use POST." });
}
