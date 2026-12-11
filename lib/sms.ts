import "server-only";

/**
 * SMS behind one function, so switching providers is an env var, not a refactor.
 *   SMS_PROVIDER=twilio (default) | brevo
 *
 * Twilio uses plain fetch, no SDK: one less dependency on a 1 GB box.
 * Use a Messaging Service (TWILIO_MESSAGING_SERVICE_SID) with your registered 10DLC or toll-free
 * number in it. Its Advanced Opt-Out handles STOP/START replies for you.
 */

export type SmsResult = { ok: true; id: string | null } | { ok: false; error: string; optedOut?: boolean };

type Provider = "twilio" | "brevo";
const provider = (): Provider => (process.env.SMS_PROVIDER === "brevo" ? "brevo" : "twilio");

export function smsConfigured(): boolean {
  if (provider() === "brevo") return Boolean(process.env.BREVO_API_KEY && process.env.BREVO_SMS_SENDER);
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      (process.env.TWILIO_MESSAGING_SERVICE_SID || process.env.TWILIO_FROM_NUMBER),
  );
}

/** US numbers only. "(727) 555-1234" → "+17275551234". null if it isn't a real-looking US number. */
export function toE164(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return null;
}

/** opts.from: send from this number instead of the default (a client business's own Twilio number). */
export async function sendSms(to: string, body: string, opts: { from?: string | null } = {}): Promise<SmsResult> {
  return provider() === "brevo" ? sendBrevo(to, body) : sendTwilio(to, body, opts.from ?? null);
}

async function sendTwilio(to: string, body: string, fromOverride: string | null): Promise<SmsResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const service = process.env.TWILIO_MESSAGING_SERVICE_SID;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || (!service && !from)) return { ok: false, error: "Texting isn't set up yet (TWILIO_* env vars)." };

  const form = new URLSearchParams({ To: to, Body: body });
  if (fromOverride) form.set("From", fromOverride);
  else if (service) form.set("MessagingServiceSid", service);
  else form.set("From", from!);

  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: form,
      signal: AbortSignal.timeout(15_000),
    });
    const json = (await res.json().catch(() => ({}))) as { sid?: string; code?: number; message?: string };
    if (!res.ok) {
      console.error("[sms:twilio]", res.status, json.code, json.message);
      // 21610: this number replied STOP. Not an error to retry, a person saying no.
      if (json.code === 21610) return { ok: false, error: "They opted out of texts.", optedOut: true };
      return { ok: false, error: json.message ? `Twilio said: ${json.message}` : `Twilio returned ${res.status}.` };
    }
    return { ok: true, id: json.sid ?? null };
  } catch (e) {
    console.error("[sms:twilio]", e);
    return { ok: false, error: "Couldn't reach Twilio. Try again in a minute." };
  }
}

/**
 * Placeholder so the switch is one function away. Before turning SMS_PROVIDER=brevo on, wire this to
 * Brevo's transactional SMS endpoint (check their current API docs for the path and body), and
 * register a US sender with them first.
 */
async function sendBrevo(to: string, body: string): Promise<SmsResult> {
  void to;
  void body;
  return { ok: false, error: "Brevo SMS isn't wired up yet. Set SMS_PROVIDER=twilio or finish sendBrevo in lib/sms.ts." };
}
