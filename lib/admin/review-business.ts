import "server-only";
import { createSupabase } from "./supabase";

export type ReviewBusinessView = {
  id: string;
  displayName: string;
  reviewUrl: string;
  ownerPhones: string[];
  smsNumber: string | null;
  active: boolean;
  customers: number;
  sent: number;
  tapped: number;
};

/** The client's review texting setup plus its numbers, for the client page. null = not set up yet. */
export async function getReviewBusiness(clientId: string): Promise<ReviewBusinessView | null> {
  const db = await createSupabase();
  const { data: b } = await db
    .from("review_businesses")
    .select("id, displayName:display_name, reviewUrl:review_url, ownerPhones:owner_phones, smsNumber:sms_number, active")
    .eq("client_id", clientId)
    .maybeSingle<Omit<ReviewBusinessView, "customers" | "sent" | "tapped">>();
  if (!b) return null;

  const [customers, sent, tapped] = await Promise.all([
    db.from("review_customers").select("id", { count: "exact", head: true }).eq("business_id", b.id),
    db.from("customer_review_requests").select("id", { count: "exact", head: true }).eq("business_id", b.id).neq("status", "failed"),
    db.from("customer_review_requests").select("id", { count: "exact", head: true }).eq("business_id", b.id).eq("status", "clicked"),
  ]);
  return { ...b, customers: customers.count ?? 0, sent: sent.count ?? 0, tapped: tapped.count ?? 0 };
}

/** What owners are told to text, so you can read it off the card when you set them up. */
export function reviewTextingNumber(b: Pick<ReviewBusinessView, "smsNumber">): string | null {
  return b.smsNumber ?? process.env.REVIEW_SHARED_NUMBER ?? null;
}
