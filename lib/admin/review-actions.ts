"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./auth";
import { createSupabase } from "./supabase";
import { tables } from "./schema";
import { CONSENT_SOURCES, type ConsentSource } from "@/lib/sms-consent";
import { anythingSent, deliverReviewRequest, googleReviewUrl, type ReviewClient } from "./reviews";

export type ReviewActionResult = { ok: true; message: string } | { ok: false; error: string };

const C = tables.clients;
const P = tables.projects;

/**
 * The "Ask for a review" button on a finished project.
 * smsConsent: how they said texts are OK (you ticked the box and picked how), or null.
 * Saved on the client so you only do it once.
 */
export async function sendProjectReviewRequest(projectId: string, smsConsent: ConsentSource | null): Promise<ReviewActionResult> {
  await requireAdmin();
  if (!googleReviewUrl()) return { ok: false, error: "Set GOOGLE_REVIEW_URL (or GOOGLE_PLACE_ID) first so the link has somewhere to go." };

  const db = await createSupabase();
  const { data: project, error: pErr } = await db
    .from(P.table)
    .select(`id:${P.columns.id}, status:${P.columns.status}, clientId:${P.columns.clientId}`)
    .eq(P.columns.id, projectId)
    .maybeSingle<{ id: string; status: string; clientId: string | null }>();
  if (pErr || !project) return { ok: false, error: pErr?.message ?? "Project not found." };
  if (!project.clientId) return { ok: false, error: "Link this project to a client first." };
  if (project.status !== "done") return { ok: false, error: "Mark the project done first. Ask after the win, not before." };

  const { data: existing } = await db.from("review_requests").select("id").eq("project_id", projectId).maybeSingle();
  if (existing) return { ok: false, error: "Already asked for this project." };

  if (smsConsent && CONSENT_SOURCES.includes(smsConsent)) {
    await db
      .from(C.table)
      .update({ sms_consent_at: new Date().toISOString(), sms_consent_source: smsConsent })
      .eq(C.columns.id, project.clientId)
      .is("sms_consent_at", null);
  }

  const { data: client, error: cErr } = await db
    .from(C.table)
    .select(
      `id:${C.columns.id}, name:${C.columns.name}, contactName:${C.columns.contactName}, email:${C.columns.email}, phone:${C.columns.phone}, smsConsentAt:sms_consent_at`,
    )
    .eq(C.columns.id, project.clientId)
    .maybeSingle<ReviewClient>();
  if (cErr || !client) return { ok: false, error: cErr?.message ?? "Client not found." };
  if (!client.email && !client.phone) return { ok: false, error: "This client has no email or phone on file." };

  // Claim the row before sending, so a double click can't send twice (unique index on project_id).
  const token = randomBytes(6).toString("base64url"); // 8 chars, plenty for a few hundred links
  const { data: row, error: insErr } = await db
    .from("review_requests")
    .insert({ client_id: client.id, project_id: projectId, token })
    .select("id")
    .single<{ id: string }>();
  if (insErr || !row) return { ok: false, error: insErr?.code === "23505" ? "Already asked for this project." : (insErr?.message ?? "Couldn't save.") };

  const res = await deliverReviewRequest(db, client, token, { reminder: false });
  const sent = anythingSent(res);
  await db
    .from("review_requests")
    .update({
      status: sent ? "sent" : "failed",
      sms_status: res.smsStatus,
      email_status: res.emailStatus,
      last_error: res.error,
      sent_at: sent ? new Date().toISOString() : null,
    })
    .eq("id", row.id);

  if (!sent) {
    // Free the project up so you can fix the problem and press the button again.
    await db.from("review_requests").delete().eq("id", row.id);
    return { ok: false, error: res.error ?? "Nothing could be sent. Check the client's email and phone." };
  }

  revalidatePath(`/admin/projects/${projectId}`);
  const how = [res.smsStatus === "sent" && "text", res.emailStatus === "sent" && "email"].filter(Boolean).join(" + ");
  return { ok: true, message: `Review request sent by ${how}.` };
}
