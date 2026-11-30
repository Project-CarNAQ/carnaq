/*
  POST /api/waitlist: validates an early-access registration on the server and saves it to the Google Sheet.
  Answers { ok: true, duplicate?: true } or { ok: false, error, fields? } with a status the form understands.
*/
import { waitlistSchema, fieldErrors } from "@/lib/validations";
import { readJson, rateLimited, sendToSheet } from "@/lib/sheets";

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return reply(400, { ok: false, error: "The form couldn't be read. Refresh the page and try again." });

  // People never see this field; bots fill it in. Answer as if it worked and keep nothing.
  if (typeof body.company === "string" && body.company.trim()) return reply(200, { ok: true });

  if (rateLimited(request, "waitlist")) {
    return reply(429, { ok: false, error: "Too many attempts from this connection. Please wait a few minutes and try again." });
  }

  const parsed = waitlistSchema.safeParse({ ...body, consent: body.consent === true || body.consent === "on" || body.consent === "yes" });
  if (!parsed.success) return reply(422, { ok: false, error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) });

  const d = parsed.data;
  const result = await sendToSheet("waitlist", {
    full_name: d.fullName,
    email: d.email,
    phone: d.phone,
    city: d.city,
    interest: d.interest,
    consent: true,
    consent_at: new Date().toISOString(),
    source: typeof body.source === "string" ? body.source.slice(0, 60) : "website",
  });

  if (!result.ok) return reply(502, { ok: false, error: "We couldn't save your registration just now. Please try again in a minute." });
  return reply(200, { ok: true, duplicate: result.duplicate ?? false });
}

export function GET() {
  return reply(405, { ok: false, error: "Use POST." });
}
