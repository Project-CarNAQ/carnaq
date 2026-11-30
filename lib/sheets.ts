import "server-only";

/*
  Server-side helpers for the API routes: forwarding to the Google Apps Script web app that writes the Sheet
  (google-apps-script/Code.gs), and a small per-IP rate limit.

  Env: GOOGLE_SHEETS_WEBHOOK_URL, WAITLIST_SECRET. Neither ever reaches the browser.
*/

export type SheetResult = { ok: true; duplicate?: boolean } | { ok: false; reason: "not-configured" | "refused" | "unreachable" };

export async function sendToSheet(type: "waitlist" | "contact", record: Record<string, unknown>): Promise<SheetResult> {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const secret = process.env.WAITLIST_SECRET;
  if (!url || !secret) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[sheet] dev ${type} (no sheet configured):`, record);
      return { ok: true };
    }
    console.error("[sheet] GOOGLE_SHEETS_WEBHOOK_URL or WAITLIST_SECRET is not set");
    return { ok: false, reason: "not-configured" };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      // Apps Script reads the raw body from e.postData.contents; text/plain keeps it a simple request.
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, type, ...record }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const out = (await res.json().catch(() => ({}))) as { ok?: boolean; duplicate?: boolean; error?: string };
    if (!res.ok || !out.ok) {
      console.error(`[sheet] ${type} refused`, res.status, out.error);
      return { ok: false, reason: "refused" };
    }
    return { ok: true, duplicate: Boolean(out.duplicate) };
  } catch (err) {
    console.error(`[sheet] ${type} request failed`, err);
    return { ok: false, reason: "unreachable" };
  }
}

/*
  A sliding-window limit per IP: `limit` requests per `windowMs`. It lives in the memory of one server instance,
  so on Vercel it is a speed bump for scripted abuse rather than a hard guarantee; the honeypot field and the Sheet's
  duplicate check do the rest.
*/
const hits = new Map<string, number[]>();
export function rateLimited(request: Request, bucket: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
  return recent.length > limit;
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get("content-type") ?? "";
  try {
    if (type.includes("application/json")) return (await request.json()) as Record<string, unknown>;
    if (type.includes("form")) return Object.fromEntries((await request.formData()).entries());
  } catch {}
  return null;
}
