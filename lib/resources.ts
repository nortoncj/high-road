import "server-only";

import { cookies } from "next/headers";
import { site } from "@/content/home";
import { resourceEmail, resourceLibrary, type Resource } from "@/content/resources";
import { buildResourceEmail, unsubscribeMailto } from "@/lib/resource-email";
import { supabaseAdmin } from "@/lib/supabase/admin";

/** Set once someone gives their email for a tool. Unlocks every tool for a year. */
export const TOOLS_COOKIE = "wtn_tools";
export const TOOLS_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Has this browser already unlocked the tools? Call inside a <Suspense> boundary (it reads cookies). */
export async function hasToolAccess() {
  return (await cookies()).has(TOOLS_COOKIE);
}

/**
 * Adds (or updates) the contact in Brevo on BREVO_RESOURCES_LIST_ID. Never the newsletter list: the gate
 * promises no spam. FIRSTNAME is one of Brevo's built-in attributes, so it needs no setup.
 * Returns false (and does nothing) when the list isn't set, so the lead row alone carries the signup.
 */
export async function addResourceContact(email: string, firstName: string): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_RESOURCES_LIST_ID);
  if (!apiKey || !listId) return false;

  try {
    const res = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        email,
        listIds: [listId],
        updateEnabled: true,
        ...(firstName ? { attributes: { FIRSTNAME: firstName } } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[resources] Brevo contact rejected", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[resources] Brevo contact request failed", err);
    return false;
  }
}

/**
 * Saves the signup to the admin's leads. One person, one lead: if this email is already a lead (from any
 * form), the request is added to that lead's message instead, so three checklists don't make three
 * leads or three alerts. A new row fires the usual lead alert webhook.
 */
export async function saveResourceLead(email: string, firstName: string, resource: Resource): Promise<boolean> {
  const when = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" });
  const what = `the ${resource.title} (${resourceLibrary.typeBadge[resource.type].toLowerCase()})`;

  try {
    const db = supabaseAdmin();
    // ilike so the match ignores case; % and _ are escaped so they match themselves.
    const { data: existing, error: findError } = await db
      .from("leads")
      .select("id, message")
      .ilike("email", email.replace(/[\\%_]/g, "\\$&"))
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (findError) console.error("[resources] lead lookup failed", findError.message);

    if (existing) {
      const message = `${existing.message ?? ""}\n\nAlso asked for ${what} on /resources, ${when}.`.trim();
      if (message.length > 4000) return true; // Already a lead with plenty of history; nothing lost.
      const { error } = await db.from("leads").update({ message }).eq("id", existing.id);
      if (error) console.error("[resources] lead update failed", error.message);
      return !error;
    }

    const { error } = await db.from("leads").insert({
      name: firstName || email.split("@")[0],
      contact_method: "email",
      email,
      message: `Asked for ${what} on /resources, ${when}.`,
      source: "resource",
      email_sent: false,
    });
    if (error) console.error("[resources] lead insert failed", error.message);
    return !error;
  } catch (err) {
    console.error("[resources] Supabase unreachable", err);
    return false;
  }
}

/** Emails a checklist or download to the person who asked for it. Returns true if Brevo accepted it. */
export async function sendResourceEmail({
  to,
  firstName,
  resource,
  file,
}: {
  to: string;
  firstName: string;
  resource: Resource;
  file: string;
}): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.RESOURCE_EMAIL_FROM || process.env.LEAD_ALERT_FROM;
  if (!apiKey || !from || resource.type === "tool") {
    console.error("[resources] BREVO_API_KEY or RESOURCE_EMAIL_FROM / LEAD_ALERT_FROM missing");
    return false;
  }

  const { subject, html, text } = buildResourceEmail({ firstName, resource, file });

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: resourceEmail.senderName, email: from },
        to: [{ email: to, ...(firstName ? { name: firstName } : {}) }],
        // Replies go to your real inbox, not the sending address.
        replyTo: { email: site.email, name: site.name },
        subject,
        htmlContent: html,
        textContent: text,
        tags: ["resource", resource.id],
        // Gmail and Apple Mail show their own unsubscribe button from this.
        headers: { "List-Unsubscribe": `<${unsubscribeMailto}>` },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[resources] Brevo email rejected", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[resources] Brevo email request failed", err);
    return false;
  }
}
