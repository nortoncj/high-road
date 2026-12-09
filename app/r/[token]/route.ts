import { createServiceSupabase } from "@/lib/admin/supabase-service";
import { googleReviewUrl, siteUrl } from "@/lib/admin/reviews";

/**
 * The link in review texts and emails: /r/<token>.
 * Logs the tap, then sends them to Google's review box. Public and signed out, so it uses the
 * service role, but it can only ever set clicked_at on the one row whose token it was given.
 */

// Link previews (iMessage, Facebook, Slack...) fetch the URL before a human taps it.
// Counting those would mark everyone "clicked" and kill their reminder.
const PREVIEW_BOT = /bot|crawl|spider|preview|facebookexternalhit|facebot|whatsapp|slack|discord|telegram|skypeuripreview|outlook|google-?safety|proofpoint|mimecast|barracuda/i;
const TOKEN_RE = /^[A-Za-z0-9_-]{6,24}$/;

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const target = googleReviewUrl() ?? siteUrl();

  if (TOKEN_RE.test(token) && !PREVIEW_BOT.test(req.headers.get("user-agent") ?? "")) {
    try {
      const db = createServiceSupabase();
      await db
        .from("review_requests")
        .update({ status: "clicked", clicked_at: new Date().toISOString() })
        .eq("token", token)
        .is("clicked_at", null);
    } catch (e) {
      // Never block the review over a logging hiccup.
      console.error("[review-link]", e);
    }
  }

  return new Response(null, { status: 302, headers: { location: target, "cache-control": "no-store" } });
}
