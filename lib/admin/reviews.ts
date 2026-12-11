import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { escapeHtml, sendEmail } from "./brevo";
import { sendSms, smsConfigured, toE164 } from "@/lib/sms";

/**
 * Google review requests: one tap for the client, zero logins.
 * Text (if they OK'd texts) + email, both pointing at /r/<token>, which logs the click and bounces
 * to Google's "write a review" box. One reminder after 3 days if nobody tapped, then we stop.
 *
 * Everybody gets the same link. No "were you happy?" gate in front of Google: Google's policy and the
 * FTC's review rule both say no to filtering out unhappy customers.
 */

export const REMINDER_AFTER_DAYS = 3;
/** Don't remind anyone about a request older than this (e.g. if the cron was off for a while). */
export const REMINDER_MAX_AGE_DAYS = 14;

export type ReviewClient = {
  id: string;
  name: string | null;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  smsConsentAt: string | null;
};

export type ReviewRequestRow = {
  id: string;
  token: string;
  status: "sent" | "clicked" | "failed";
  smsStatus: string | null;
  emailStatus: string | null;
  lastError: string | null;
  sentAt: string | null;
  clickedAt: string | null;
  reminderSentAt: string | null;
};

export const reviewRequestColumns =
  "id, token, status, smsStatus:sms_status, emailStatus:email_status, lastError:last_error, sentAt:sent_at, clickedAt:clicked_at, reminderSentAt:reminder_sent_at";

/** Where the link ends up. GOOGLE_REVIEW_URL wins (your g.page/r/.../review short link works great). */
export function googleReviewUrl(): string | null {
  if (process.env.GOOGLE_REVIEW_URL) return process.env.GOOGLE_REVIEW_URL;
  const placeId = process.env.GOOGLE_PLACE_ID;
  return placeId ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}` : null;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.webtechninjas.com").replace(/\/$/, "");
}

const firstName = (c: ReviewClient) => (c.contactName ?? c.name ?? "").trim().split(/\s+/)[0] || "there";

/** Short on purpose: under ~160 characters is one SMS segment, and older folks read short texts. */
function smsBody(c: ReviewClient, link: string, reminder: boolean) {
  return reminder
    ? `Hi ${firstName(c)}, Chris at WebTech Ninjas again. If you have a minute, a quick Google review would mean a lot: ${link} Reply STOP to opt out`
    : `Hi ${firstName(c)}, it's Chris at WebTech Ninjas. Thank you for working with us! Would you leave us a quick Google review? ${link} Reply STOP to opt out`;
}

function email(c: ReviewClient, link: string, reminder: boolean) {
  const name = escapeHtml(firstName(c));
  const subject = reminder ? "Quick favor? (30 seconds)" : "Thank you! One quick favor";
  const lead = reminder
    ? "Just a gentle reminder in case my last note got buried."
    : "Thank you for trusting WebTech Ninjas with your website. It was a pleasure working with you.";
  const footer = reminder
    ? "This is my last note about it. Questions? Just reply."
    : "One reminder follows in 3 days if you haven't had a chance. Rather not get it? Just reply and let me know.";
  const terms = `${siteUrl()}/terms`;
  // Big text, one giant button, nothing else to click. Built for people who hate email.
  const html = `<!doctype html><html><body style="margin:0;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border-radius:12px;" cellpadding="0" cellspacing="0"><tr><td style="padding:32px;font-size:19px;line-height:1.55;color:#1a1a1a;">
<p style="margin:0 0 16px;">Hi ${name},</p>
<p style="margin:0 0 16px;">${lead}</p>
<p style="margin:0 0 28px;">If you have a minute, a short Google review helps other business owners find us. Just tap the button below, pick your stars, and say a few words.</p>
<p style="margin:0 0 28px;text-align:center;"><a href="${link}" style="display:inline-block;background:#1a73e8;color:#ffffff;text-decoration:none;font-size:21px;font-weight:bold;padding:18px 34px;border-radius:10px;">Leave a Google review</a></p>
<p style="margin:0;">Thank you so much,<br>Chris Norton<br>WebTech Ninjas</p>
<p style="margin:28px 0 0;font-size:14px;line-height:1.5;color:#666666;">${footer} <a href="${terms}" style="color:#666666;">Text and email terms</a></p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `Hi ${firstName(c)},\n\n${lead}\n\nIf you have a minute, a short Google review helps other business owners find us:\n${link}\n\nThank you so much,\nChris Norton\nWebTech Ninjas\n\n${footer}\nText and email terms: ${terms}`;
  return { subject, html, text };
}

/**
 * Sends one round (first ask or the reminder) by text and email. Never throws.
 * `db` is whatever client the caller is allowed to use (admin RLS client, or service role in the cron).
 */
export async function deliverReviewRequest(
  db: SupabaseClient,
  client: ReviewClient,
  token: string,
  opts: { reminder: boolean },
): Promise<{ smsStatus: string; emailStatus: string; error: string | null }> {
  const link = `${siteUrl()}/r/${token}`;
  const errors: string[] = [];

  // Text
  let smsStatus = "off";
  const phone = toE164(client.phone);
  if (!smsConfigured()) smsStatus = "off";
  else if (!phone) smsStatus = "no_phone";
  else if (!client.smsConsentAt) smsStatus = "no_consent";
  else {
    const { data: out } = await db.from("sms_opt_outs").select("phone").eq("phone", phone).maybeSingle();
    if (out) smsStatus = "opted_out";
    else {
      const res = await sendSms(phone, smsBody(client, link, opts.reminder));
      if (res.ok) smsStatus = "sent";
      else if (res.optedOut) {
        smsStatus = "opted_out";
        await db.from("sms_opt_outs").upsert([{ phone }], { onConflict: "phone", ignoreDuplicates: true });
      } else {
        smsStatus = "failed";
        errors.push(res.error);
      }
    }
  }

  // Email
  let emailStatus = "no_email";
  if (client.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email)) {
    const mail = email(client, link, opts.reminder);
    const res = await sendEmail({
      to: { email: client.email, name: client.contactName ?? client.name },
      ...mail,
      tags: [opts.reminder ? "review-reminder" : "review-request"],
    });
    emailStatus = res.ok ? "sent" : "failed";
    if (!res.ok) errors.push(res.error);
  }

  return { smsStatus, emailStatus, error: errors.length ? errors.join(" ") : null };
}

export const anythingSent = (r: { smsStatus: string; emailStatus: string }) => r.smsStatus === "sent" || r.emailStatus === "sent";
