import "server-only";
import { createSupabase } from "./supabase";
import { tables } from "./schema";
import { reviewRequestColumns, type ReviewRequestRow } from "./reviews";

/** What the project page's review card needs. Admin RLS client, like every other admin read. */
export async function getReviewCardData(projectId: string, clientId: string) {
  const db = await createSupabase();
  const C = tables.clients;
  const [client, request] = await Promise.all([
    db.from(C.table).select(`phone:${C.columns.phone}, smsConsentAt:sms_consent_at`).eq(C.columns.id, clientId).maybeSingle<{ phone: string | null; smsConsentAt: string | null }>(),
    db.from("review_requests").select(reviewRequestColumns).eq("project_id", projectId).maybeSingle<ReviewRequestRow>(),
  ]);
  return {
    hasPhone: Boolean(client.data?.phone),
    hasConsent: Boolean(client.data?.smsConsentAt),
    existing: request.data ?? null,
  };
}
