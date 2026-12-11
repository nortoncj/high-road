import "server-only";
import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { siteUrl } from "@/lib/admin/reviews";
import { sendSms, toE164 } from "@/lib/sms";
import { HELP_TEXT, parseCommand } from "./parse";

export type ReviewBusiness = {
  id: string;
  display_name: string;
  review_url: string;
  owner_phones: string[];
  sms_number: string | null;
};

type Customer = {
  id: string;
  first_name: string;
  last_name: string | null;
  phone: string;
  opted_out_at: string | null;
  /** When the owner confirmed this customer said texts are OK. Null = no texts. */
  sms_consent_at: string | null;
};
const CUSTOMER_COLS = "id, first_name, last_name, phone, opted_out_at, sms_consent_at";

/** Don't text the same customer twice in this many days, however many times the owner asks. */
const RESEND_COOLDOWN_DAYS = 30;
const PICK_TTL_MIN = 30;

const fullName = (c: Pick<Customer, "first_name" | "last_name">) => [c.first_name, c.last_name].filter(Boolean).join(" ");
const prettyPhone = (e164: string) => {
  const d = e164.replace(/^\+1/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : e164;
};
const shortDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });

/**
 * Neutral wording on purpose: every customer gets the same ask. No "if you were happy" filter:
 * Google's review policy says not to selectively ask happy customers, and the FTC's review rule
 * goes after suppressing negative reviews.
 */
function customerMessage(b: ReviewBusiness, c: Customer, link: string) {
  return `Hi ${c.first_name}, thanks for choosing ${b.display_name}! Would you take a minute to leave us a Google review? ${link}\nReply STOP to opt out`;
}

/** Everything an owner can text. Returns the reply to send back. Never throws. */
export async function handleOwnerText(db: SupabaseClient, b: ReviewBusiness, ownerPhone: string, body: string): Promise<string> {
  try {
    const cmd = parseCommand(body);
    switch (cmd.kind) {
      case "help":
        return HELP_TEXT;

      case "new_bad":
        return "I need a name and a 10 digit phone number, like:\nnew John Smith 7275551234";

      case "new": {
        const phone = toE164(cmd.phone);
        if (!phone) return "That phone number doesn't look right. Try:\nnew John Smith 7275551234";
        // Leave consent out of the row unless they gave it, so re-saving a customer never wipes an earlier OK.
        const consent = cmd.consent ? { sms_consent_at: new Date().toISOString(), sms_consent_source: "owner_confirmed" } : {};
        const { data: saved, error } = await db
          .from("review_customers")
          .upsert([{ business_id: b.id, first_name: cmd.first, last_name: cmd.last, phone, ...consent }], { onConflict: "business_id,phone" })
          .select(CUSTOMER_COLS)
          .single<Customer>();
        if (error || !saved) throw error ?? new Error("upsert failed");
        const head = `Customer saved: ${fullName(saved)} ${prettyPhone(phone)}`;
        if (saved.sms_consent_at) return `${head}\n\nTo ask for a review, text:\nreview ${saved.first_name}`;
        await askConsent(db, b.id, ownerPhone, saved.id);
        return `${head}\n\n${consentQuestion(saved)}`;
      }

      case "review": {
        const matches = await findCustomers(db, b.id, cmd.query);
        if (!matches.length) return `I couldn't find "${cmd.query}". Save them first:\nnew ${cmd.query} 7275551234`;
        if (matches.length === 1) return sendToCustomer(db, b, ownerPhone, matches[0]);

        await db.from("review_pending_picks").upsert(
          [
            {
              owner_phone: ownerPhone,
              business_id: b.id,
              customer_ids: matches.map((m) => m.id),
              expires_at: new Date(Date.now() + PICK_TTL_MIN * 60_000).toISOString(),
            },
          ],
          { onConflict: "owner_phone,business_id" },
        );
        const list = matches.map((m, i) => `${i + 1}. ${fullName(m)}`).join("\n");
        return `Which one?\n\n${list}\n\nReply with the number, like:\n1`;
      }

      case "pick": {
        const { data: pick } = await db
          .from("review_pending_picks")
          .select("customer_ids, expires_at")
          .eq("owner_phone", ownerPhone)
          .eq("business_id", b.id)
          .maybeSingle<{ customer_ids: string[]; expires_at: string }>();
        if (!pick || new Date(pick.expires_at) < new Date()) return "Who should I text? Try:\nreview John";
        const id = pick.customer_ids[cmd.n - 1];
        if (!id) return `Pick a number from 1 to ${pick.customer_ids.length}.`;
        const { data: c } = await db.from("review_customers").select(CUSTOMER_COLS).eq("id", id).maybeSingle<Customer>();
        if (!c) return "I lost track of that customer. Try:\nreview John";
        await db.from("review_pending_picks").delete().eq("owner_phone", ownerPhone).eq("business_id", b.id);
        return sendToCustomer(db, b, ownerPhone, c);
      }

      case "consent":
        return confirmConsent(db, b.id, ownerPhone, cmd.query);

      case "stats":
        return stats(db, b.id);
    }
  } catch (e) {
    console.error("[client-reviews]", e);
    return "Something went wrong on my end. Try again in a minute. If it keeps happening, call Chris.";
  }
}

async function findCustomers(db: SupabaseClient, businessId: string, query: string): Promise<Customer[]> {
  const cols = CUSTOMER_COLS;
  const phone = toE164(query);
  if (phone) {
    const { data } = await db.from("review_customers").select(cols).eq("business_id", businessId).eq("phone", phone);
    return (data ?? []) as Customer[];
  }

  // Letters, spaces, apostrophes and hyphens only, so nothing odd reaches the filter.
  const words = query.replace(/[^\p{L}\s'-]/gu, "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  let q = db.from("review_customers").select(cols).eq("business_id", businessId);
  if (words.length === 1) {
    q = q.or(`first_name.ilike.${words[0]}%,last_name.ilike.${words[0]}%`);
  } else {
    q = q.ilike("first_name", `${words[0]}%`).ilike("last_name", `${words.slice(1).join(" ")}%`);
  }
  const { data } = await q.order("first_name").order("last_name").limit(9);
  return (data ?? []) as Customer[];
}

async function sendToCustomer(db: SupabaseClient, b: ReviewBusiness, ownerPhone: string, c: Customer): Promise<string> {
  const name = fullName(c);
  if (c.opted_out_at) return `${name} replied STOP, so I can't text them anymore.`;
  // TCPA: no OK, no text. Ask the owner instead of guessing.
  if (!c.sms_consent_at) {
    await askConsent(db, b.id, ownerPhone, c.id);
    return `I can only text customers who said it's OK.\n\n${consentQuestion(c)}\n\nThen text:\nreview ${c.first_name}`;
  }

  const since = new Date(Date.now() - RESEND_COOLDOWN_DAYS * 86_400_000).toISOString();
  const { data: recent } = await db
    .from("customer_review_requests")
    .select("sent_at")
    .eq("customer_id", c.id)
    .neq("status", "failed")
    .gte("sent_at", since)
    .order("sent_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ sent_at: string }>();
  if (recent) return `You already asked ${name} on ${shortDay(recent.sent_at)}. One ask is plenty, more can annoy them.`;

  const token = randomBytes(6).toString("base64url");
  const { data: row, error } = await db
    .from("customer_review_requests")
    .insert({ business_id: b.id, customer_id: c.id, token })
    .select("id")
    .single<{ id: string }>();
  if (error || !row) throw error ?? new Error("insert failed");

  const res = await sendSms(c.phone, customerMessage(b, c, `${siteUrl()}/r/${token}`), { from: b.sms_number });
  if (!res.ok) {
    if (res.optedOut) await db.from("review_customers").update({ opted_out_at: new Date().toISOString() }).eq("id", c.id);
    await db.from("customer_review_requests").update({ status: "failed", last_error: res.error }).eq("id", row.id);
    return res.optedOut ? `${name} replied STOP, so I can't text them anymore.` : `Couldn't text ${name}. Try again later, or call Chris.`;
  }
  return `Sent! ${name} got your review link.`;
}

function consentQuestion(c: Pick<Customer, "first_name">) {
  return `Did ${c.first_name} say it's OK to get a text from you? If yes, reply:\nyes`;
}

/** Remember who a bare "yes" is about, for PICK_TTL_MIN minutes. */
async function askConsent(db: SupabaseClient, businessId: string, ownerPhone: string, customerId: string) {
  const { error } = await db.from("review_pending_consent").upsert(
    [
      {
        owner_phone: ownerPhone,
        business_id: businessId,
        customer_id: customerId,
        expires_at: new Date(Date.now() + PICK_TTL_MIN * 60_000).toISOString(),
      },
    ],
    { onConflict: "owner_phone,business_id" },
  );
  if (error) throw error;
}

/** "yes" (the customer we just asked about) or "ok John" (by name or phone). */
async function confirmConsent(db: SupabaseClient, businessId: string, ownerPhone: string, query: string | null): Promise<string> {
  let c: Customer | null = null;
  if (query) {
    const matches = await findCustomers(db, businessId, query);
    if (!matches.length) return `I couldn't find "${query}". Save them first:\nnew ${query} 7275551234 ok`;
    if (matches.length > 1) {
      return `More than one match:\n\n${matches.map((m) => fullName(m)).join("\n")}\n\nUse their full name or phone, like:\nok ${fullName(matches[0])}`;
    }
    c = matches[0];
  } else {
    const { data: pending } = await db
      .from("review_pending_consent")
      .select("customer_id, expires_at")
      .eq("owner_phone", ownerPhone)
      .eq("business_id", businessId)
      .maybeSingle<{ customer_id: string; expires_at: string }>();
    if (!pending || new Date(pending.expires_at) < new Date()) return "Who said it's OK to text them? Try:\nok John";
    const { data } = await db.from("review_customers").select(CUSTOMER_COLS).eq("id", pending.customer_id).maybeSingle<Customer>();
    c = data;
    if (!c) return "I lost track of that customer. Try:\nok John";
  }

  await db.from("review_pending_consent").delete().eq("owner_phone", ownerPhone).eq("business_id", businessId);
  if (!c.sms_consent_at) {
    const { error } = await db
      .from("review_customers")
      .update({ sms_consent_at: new Date().toISOString(), sms_consent_source: "owner_confirmed" })
      .eq("id", c.id);
    if (error) throw error;
  }
  const stop = c.opted_out_at ? `\n\nHeads up: ${c.first_name} replied STOP before, so I still can't text them unless they text START.` : "";
  return `Got it, ${fullName(c)} said texts are OK.${stop}\n\nTo ask for a review, text:\nreview ${c.first_name}`;
}

async function stats(db: SupabaseClient, businessId: string): Promise<string> {
  const [customers, sent, tapped] = await Promise.all([
    db.from("review_customers").select("id", { count: "exact", head: true }).eq("business_id", businessId),
    db.from("customer_review_requests").select("id", { count: "exact", head: true }).eq("business_id", businessId).neq("status", "failed"),
    db.from("customer_review_requests").select("id", { count: "exact", head: true }).eq("business_id", businessId).eq("status", "clicked"),
  ]);
  const s = sent.count ?? 0;
  const t = tapped.count ?? 0;
  return `Customers: ${customers.count ?? 0}\n\nReview requests sent: ${s}\n\nTapped the link: ${t}\n\nWaiting on: ${s - t}`;
}
