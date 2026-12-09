import "server-only";
import { cacheLife } from "next/cache";

/**
 * Rating, review count and up to five reviews for the business, from the Places API (New).
 * Needs GOOGLE_PLACE_ID and GOOGLE_MAPS_KEY on the server (and at build time, since the homepage prerenders).
 * Google picks the five ("most relevant") and the API has no way to ask for more.
 */

export type GoogleReview = {
  id: string;
  author: string;
  /** The reviewer's Google profile. Google's terms say to link the name to it. */
  authorUri?: string;
  photo?: string;
  rating: number;
  text: string;
  /** e.g. "2 weeks ago", already worded by Google. */
  when: string;
  publishTime?: string;
};

export type GoogleReviews = {
  rating: number;
  count: number;
  reviews: GoogleReview[];
  /** The listing's reviews on Google Maps. */
  reviewsUri?: string;
  writeReviewUri?: string;
};

type PlaceResponse = {
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: { reviewsUri?: string; writeAReviewUri?: string };
  reviews?: {
    name: string;
    rating: number;
    relativePublishTimeDescription?: string;
    publishTime?: string;
    text?: { text: string };
    originalText?: { text: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  }[];
};

const FIELDS = "rating,userRatingCount,reviews,googleMapsUri,googleMapsLinks";

/** Cached for a day. Throws on failure so a bad response is never the thing that gets cached. */
async function fetchPlace(placeId: string, key: string): Promise<PlaceResponse> {
  "use cache";
  cacheLife("days");

  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Places API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** null when the env vars aren't set, Google is down, or the listing has no reviews yet. Callers hide the section. */
export async function getGoogleReviews(): Promise<GoogleReviews | null> {
  const placeId = process.env.GOOGLE_PLACE_ID;
  const key = process.env.GOOGLE_MAPS_KEY;
  if (!placeId || !key) return null;

  try {
    const place = await fetchPlace(placeId, key);
    if (!place.rating || !place.userRatingCount) return null;

    const reviews: GoogleReview[] = (place.reviews ?? [])
      // Star-only reviews have nothing to quote.
      .filter((r) => (r.text?.text ?? r.originalText?.text)?.trim())
      .map((r) => ({
        id: r.name,
        author: r.authorAttribution?.displayName ?? "Google user",
        authorUri: r.authorAttribution?.uri,
        photo: r.authorAttribution?.photoUri,
        rating: r.rating,
        text: (r.text?.text ?? r.originalText?.text ?? "").trim(),
        when: r.relativePublishTimeDescription ?? "",
        publishTime: r.publishTime,
      }));

    return {
      rating: place.rating,
      count: place.userRatingCount,
      reviews,
      reviewsUri: place.googleMapsLinks?.reviewsUri ?? place.googleMapsUri,
      writeReviewUri: place.googleMapsLinks?.writeAReviewUri,
    };
  } catch (err) {
    console.error("[google-reviews]", err);
    return null;
  }
}
