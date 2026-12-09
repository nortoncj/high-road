import { timingSafeEqual } from "node:crypto";
import { createServiceSupabase } from "@/lib/admin/supabase-service";
import { tables } from "@/lib/admin/schema";
import { deliverReviewRequest, REMINDER_AFTER_DAYS, REMINDER_MAX_AGE_DAYS, type ReviewClient } from "@/lib/admin/reviews";

/**
 * Daily cron (GitHub Actions, .github/workflows/review-reminders.yml) → POST here with x-cron-secret.
 * One reminder per request, only if nobody tapped the link in REMINDER_AFTER_DAYS days. Then we stop.
 * No signed-in user, so service role, and only after the shared secret checks out.
 */

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function secretOk(given: string | null) {
  const want = process.env.REVIEW_CRON_SECRET;
  if (!want || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

const C = tables.clients;
const BATCH = 20; // small batches: Lightsail CPU is burstable and nobody needs 500 texts at once

export async function POST(req: Request) {
  if (!secretOk(req.headers.get("x-cron-secret"))) return json(401, { error: "bad secret" });

  const db = createServiceSupabase();
  const day = 24 * 60 * 60 * 1000;
  const due = new Date(Date.now() - REMINDER_AFTER_DAYS * day).toISOString();
  const oldest = new Date(Date.now() - REMINDER_MAX_AGE_DAYS * day).toISOString();

  const { data: rows, error } = await db
    .from("review_requests")
    .select("id, token, clientId:client_id")
    .eq("status", "sent")
    .is("clicked_at", null)
    .is("reminder_sent_at", null)
    .lte("sent_at", due)
    .gte("sent_at", oldest)
    .limit(BATCH);
  if (error) return json(500, { error: error.message });

  let sent = 0;
  for (const r of (rows ?? []) as { id: string; token: string; clientId: string }[]) {
    // Claim first: if the cron overlaps or retries, the second run finds nothing to claim.
    const claim = await db
      .from("review_requests")
      .update({ reminder_sent_at: new Date().toISOString() })
      .eq("id", r.id)
      .is("reminder_sent_at", null)
      .select("id");
    if (!claim.data?.length) continue;

    const { data: client } = await db
      .from(C.table)
      .select(
        `id:${C.columns.id}, name:${C.columns.name}, contactName:${C.columns.contactName}, email:${C.columns.email}, phone:${C.columns.phone}, smsConsentAt:sms_consent_at`,
      )
      .eq(C.columns.id, r.clientId)
      .maybeSingle<ReviewClient>();
    if (!client) continue;

    const res = await deliverReviewRequest(db, client, r.token, { reminder: true });
    if (res.smsStatus === "sent" || res.emailStatus === "sent") sent++;
    if (res.error) await db.from("review_requests").update({ last_error: res.error }).eq("id", r.id);
  }

  return json(200, { checked: rows?.length ?? 0, sent });
}
