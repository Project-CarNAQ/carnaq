/* POST /api/contact: a message from the contact page, validated and saved to the "Messages" tab of the Sheet. */
import { contactSchema, fieldErrors } from "@/lib/validations";
import { readJson, rateLimited, sendToSheet } from "@/lib/sheets";

const reply = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return reply(400, { ok: false, error: "The form couldn't be read. Refresh the page and try again." });
  if (typeof body.company === "string" && body.company.trim()) return reply(200, { ok: true });
  if (rateLimited(request, "contact", 3)) return reply(429, { ok: false, error: "Too many messages from this connection. Please try again later." });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return reply(422, { ok: false, error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) });

  const result = await sendToSheet("contact", { name: parsed.data.name, email: parsed.data.email, message: parsed.data.message });
  if (!result.ok) return reply(502, { ok: false, error: "We couldn't send your message just now. Please try again in a minute." });
  return reply(200, { ok: true });
}

export function GET() {
  return reply(405, { ok: false, error: "Use POST." });
}
