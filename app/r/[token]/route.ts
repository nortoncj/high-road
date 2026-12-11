import { createServiceSupabase } from "@/lib/admin/supabase-service";
import { googleReviewUrl, siteUrl } from "@/lib/admin/reviews";

/**
 * The link in every review text and email: /r/<token>.
 * Works for both our own asks (review_requests) and clients' customers (customer_review_requests).
 * Logs the tap, then sends them to the right Google review box. Public and signed out, so it uses the
 * service role, but it can only ever set clicked_at on the one row whose token it was given.
 */

// Link previews (iMessage, Facebook, Slack...) fetch the URL before a human taps it.
// Counting those would mark everyone "clicked" and kill their reminder.
const PREVIEW_BOT = /bot|crawl|spider|preview|facebookexternalhit|facebot|whatsapp|slack|discord|telegram|skypeuripreview|outlook|google-?safety|proofpoint|mimecast|barracuda/i;
const TOKEN_RE = /^[A-Za-z0-9_-]{6,24}$/;

const redirect = (location: string) => new Response(null, { status: 302, headers: { location, "cache-control": "no-store" } });

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  let target = googleReviewUrl() ?? siteUrl();
  if (!TOKEN_RE.test(token)) return redirect(target);
  const human = !PREVIEW_BOT.test(req.headers.get("user-agent") ?? "");

  try {
    const db = createServiceSupabase();
    const now = new Date().toISOString();

    // A client's customer? Then the link goes to that business's Google page, not ours.
    const { data: customerAsk } = await db
      .from("customer_review_requests")
      .select("id, business:review_businesses(review_url)")
      .eq("token", token)
      .maybeSingle<{ id: string; business: { review_url: string } | null }>();

    if (customerAsk) {
      if (customerAsk.business?.review_url) target = customerAsk.business.review_url;
      if (human) {
        await db.from("customer_review_requests").update({ status: "clicked", clicked_at: now }).eq("id", customerAsk.id).is("clicked_at", null);
      }
    } else if (human) {
      // Otherwise it's one of our own (WebTech Ninjas) review requests.
      await db.from("review_requests").update({ status: "clicked", clicked_at: now }).eq("token", token).is("clicked_at", null);
    }
  } catch (e) {
    // Never block the review over a logging hiccup.
    console.error("[review-link]", e);
  }

  return redirect(target);
}
