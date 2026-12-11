import { createHmac, timingSafeEqual } from "node:crypto";
import { allow } from "@/lib/rate-limit";
import { createServiceSupabase } from "@/lib/admin/supabase-service";
import { siteUrl } from "@/lib/admin/reviews";
import { handleOwnerText, type ReviewBusiness } from "@/lib/client-reviews/handle";
import { toE164 } from "@/lib/sms";

/**
 * Twilio "A message comes in" webhook (POST, form encoded). Point every review number here:
 *   Twilio > Phone Numbers (or the Messaging Service) > Integration > Webhook > https://www.webtechninjas.com/api/sms/inbound
 *
 * Owner texts → commands (lib/client-reviews). Customer texts → STOP/START bookkeeping, otherwise ignored.
 * No signed-in user, so service role, and only after Twilio's signature checks out.
 */

const STOP_WORDS = new Set(["stop", "stopall", "stop all", "unsubscribe", "cancel", "end", "quit", "revoke", "optout", "opt out"]);
const START_WORDS = new Set(["start", "unstop", "yes"]);

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const twiml = (message?: string) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${message ? `<Message>${xml(message)}</Message>` : ""}</Response>`, {
    status: 200,
    headers: { "content-type": "text/xml", "cache-control": "no-store" },
  });

/**
 * Twilio's signature: HMAC-SHA1 of the exact URL it called + every POST param (sorted, key then value).
 * Behind Nginx, req.url is the internal address, so we sign against the public URL instead.
 */
function signatureOk(signature: string | null, params: URLSearchParams): boolean {
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!token || !signature) return false;
  const url = process.env.TWILIO_WEBHOOK_URL ?? `${siteUrl()}/api/sms/inbound`;
  const data = url + [...params.keys()].sort().map((k) => k + (params.get(k) ?? "")).join("");
  const expected = createHmac("sha1", token).update(Buffer.from(data, "utf8")).digest("base64");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const params = new URLSearchParams(await req.text());
  if (!signatureOk(req.headers.get("x-twilio-signature"), params)) return new Response("bad signature", { status: 403 });

  const from = toE164(params.get("From"));
  const to = toE164(params.get("To"));
  const body = (params.get("Body") ?? "").trim();
  if (!from || !to) return twiml();

  const db = createServiceSupabase();

  // Is this a business owner?
  const { data: owned } = await db
    .from("review_businesses")
    .select("id, display_name, review_url, owner_phones, sms_number")
    .eq("active", true)
    .contains("owner_phones", [from]);
  const businesses = (owned ?? []) as ReviewBusiness[];

  if (businesses.length) {
    // Owner of two businesses? The number they texted picks which one.
    const b = businesses.find((x) => x.sms_number === to) ?? businesses.find((x) => !x.sms_number) ?? businesses[0];
    if (!allow(`sms-owner:${from}`, 30, 10 * 60 * 1000)) return twiml("Slow down a little, try again in a few minutes.");
    return twiml(await handleOwnerText(db, b, from, body));
  }

  // A customer texting back. Twilio's Advanced Opt-Out already replies and blocks; we just keep our records in sync
  // so the owner hears "they replied STOP" instead of a vague failure.
  const word = body.toLowerCase();
  if (STOP_WORDS.has(word) || START_WORDS.has(word)) {
    const stop = STOP_WORDS.has(word);
    // Which businesses send from the number they texted? A business with its own number, or every shared one.
    const { data: senders } = await db.from("review_businesses").select("id, sms_number");
    const ids = ((senders ?? []) as { id: string; sms_number: string | null }[])
      .filter((s) => (s.sms_number ? s.sms_number === to : true))
      .map((s) => s.id);
    if (ids.length) {
      await db
        .from("review_customers")
        .update({ opted_out_at: stop ? new Date().toISOString() : null })
        .eq("phone", from)
        .in("business_id", ids);
    }
  }
  return twiml();
}
