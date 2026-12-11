"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "./auth";
import { createSupabase } from "./supabase";
import type { FormState } from "./client-actions";
import { toE164 } from "@/lib/sms";

const typed = (fd: FormData) =>
  Object.fromEntries([...fd.entries()].filter((e): e is [string, string] => typeof e[1] === "string"));
const text = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Turn review texting on (or update it) for a client's business. */
export async function saveReviewBusiness(clientId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const fields: Record<string, string> = {};

  const displayName = text(fd, "display_name");
  if (!displayName) fields.display_name = "What should customers see? e.g. ABC Plumbing";

  // Only https links, so /r/<token> can never be turned into a redirect to somewhere sketchy.
  let reviewUrl = text(fd, "review_url");
  if (reviewUrl && !/^https?:\/\//i.test(reviewUrl)) reviewUrl = `https://${reviewUrl}`;
  try {
    if (!reviewUrl || new URL(reviewUrl).protocol !== "https:") throw new Error();
  } catch {
    fields.review_url = "Paste their Google review link (Business Profile > Ask for reviews).";
  }

  const rawPhones = text(fd, "owner_phones").split(/[,\n;]+/).map((p) => p.trim()).filter(Boolean);
  const ownerPhones = rawPhones.map(toE164);
  if (!rawPhones.length) fields.owner_phones = "Add the owner's cell. That's who can text commands.";
  else if (ownerPhones.some((p) => !p)) fields.owner_phones = "Use 10 digit US numbers, separated by commas.";

  const rawSms = text(fd, "sms_number");
  const smsNumber = rawSms ? toE164(rawSms) : null;
  if (rawSms && !smsNumber) fields.sms_number = "Use the Twilio number, 10 digits.";

  if (Object.keys(fields).length) return { error: "Fix the highlighted fields.", fields, values: typed(fd) };

  const db = await createSupabase();
  const { error } = await db.from("review_businesses").upsert(
    [
      {
        client_id: clientId,
        display_name: displayName,
        review_url: reviewUrl,
        owner_phones: [...new Set(ownerPhones as string[])],
        sms_number: smsNumber,
        active: fd.get("active") === "on",
      },
    ],
    { onConflict: "client_id" },
  );
  if (error) return { error: error.message, values: typed(fd) };

  revalidatePath(`/admin/clients/${clientId}`);
  return { ok: true, message: "Review texting saved." };
}
