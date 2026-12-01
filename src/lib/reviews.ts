// The one place customer reviews live.
//
// Why this file exists: until 2026-09-14 the homepage showed three quotes
// attributed to "David B." (Fort Wayne), "Sarah M." (Indianapolis) and
// "James T." (South Bend), and every blog post claimed a "4.8 Star rating
// from verified customers". Kyle confirmed those were placeholder copy from
// the original build — no such customers, no such rating. Invented reviews
// break Google's fake-engagement policy and the FTC's rule on endorsements,
// and the 2026 ranking-factors survey puts trust signals near the top, so a
// fabricated one is worse than none at all.
//
// The rule: nothing in this file unless a real customer wrote it somewhere
// Kyle can point to. Paste the review text as published, with the reviewer's
// own name, the date, and the link. Every row below was copied from the Google
// Business Profile (place id ChIJydZ_aYcRFogR5S-0uEBbno8) on 2026-12-01, when
// the listing showed 4.6 stars from 5 reviews — the list holds ALL five,
// including the 3-star one and the rating-only one, so `reviewStats()` says
// what Google says. Add new ones the same way; never drop a low one.
//
// Schema: these rows feed the homepage DISPLAY only. They are never turned
// into `AggregateRating` or `Review` markup on the business node. Google's
// review-snippet guidelines call a review of a business published on that
// business's own site "self-serving" and make LocalBusiness/Organization
// ineligible for the star feature on that basis, whatever the source, and
// they also require ratings to be collected from users directly rather than
// copied from another site. Marking these up would earn nothing and read as
// gaming. The honest aggregate is shown as text next to the quotes, with a
// link to the listing where every review can be read.

import { GOOGLE_LISTING_URL } from "./business";

export interface CustomerReview {
  /** The review text exactly as the customer published it. Do not polish it. Absent for a rating-only review. */
  quote?: string;
  /** The reviewer's name as it appears on the review. */
  name: string;
  /** "Fort Wayne, IN" — only when the reviewer states it. */
  location?: string;
  /** Stars the reviewer actually gave, 1–5. */
  rating: number;
  /** ISO date the review was posted (YYYY-MM-DD). */
  date: string;
  /** Link to the review itself, or to the listing it sits on. */
  url?: string;
}

/** The listing's reviews tab — every review, including the ones not quoted on the site. */
export const GOOGLE_REVIEWS_PAGE = "https://search.google.com/local/reviews?placeid=ChIJydZ_aYcRFogR5S-0uEBbno8";

/**
 * Real, attributable reviews, copied verbatim from the Google Business
 * Profile. Newest first. Keep every review the listing shows, whatever its
 * rating, so the computed aggregate matches Google's.
 */
export const REVIEWS: CustomerReview[] = [
  {
    quote: "Only had 1 model on display. Easy to find.",
    name: "Joe Brazelton",
    rating: 3,
    date: "2026-07-28",
    url: GOOGLE_REVIEWS_PAGE,
  },
  {
    quote: "Come see Kyle...he'll take care of you. 🤌🏽",
    name: "Chuckie Geyer",
    rating: 5,
    date: "2025-12-15",
    url: GOOGLE_REVIEWS_PAGE,
  },
  {
    quote:
      "Kyle is highly professional, personable, has integrity and will be patient with you throughout the buying process. Highly recommend!",
    name: "Lucas Button",
    rating: 5,
    date: "2025-10-03",
    url: GOOGLE_REVIEWS_PAGE,
  },
  {
    quote:
      "The showroom was very inviting, with a comfortable and professional atmosphere. Kyle and Michael demonstrated an impressive level of knowledge, attentiveness, and professionalism throughout our visit. Although we are in the early stages of future planning, their guidance and thoughtful ideas gave us great confidence in their abilities. Based on our experience, we fully expect this will be the team we entrust to build our new home when the time comes.",
    name: "Dawn Hightshoe-Bowers",
    rating: 5,
    date: "2025-09-11",
    url: GOOGLE_REVIEWS_PAGE,
  },
  {
    // Rating only — the reviewer wrote no text.
    name: "Joshua Herrmann",
    rating: 5,
    date: "2025-09-11",
    url: GOOGLE_REVIEWS_PAGE,
  },
];

/** Where visitors read and leave reviews — the Google Business Profile. */
export const GOOGLE_REVIEWS_URL = GOOGLE_LISTING_URL;

/**
 * The rating to show, computed from every review we hold — or null when there
 * are none. Callers must treat null as "show no rating at all", never as a
 * reason to fall back to a default. Display copy only; see the schema note.
 */
export function reviewStats(): { ratingValue: number; reviewCount: number } | null {
  if (REVIEWS.length === 0) return null;
  const total = REVIEWS.reduce((sum, r) => sum + r.rating, 0);
  return {
    ratingValue: Math.round((total / REVIEWS.length) * 10) / 10,
    reviewCount: REVIEWS.length,
  };
}

/** True when the site has real reviews to show. */
export function hasReviews(): boolean {
  return REVIEWS.length > 0;
}

/**
 * The reviews quoted on the homepage: those with text, highest rating first,
 * newest first within a rating, at most `limit`. A deterministic rule rather
 * than a hand-picked list, shown beside the full aggregate and a link to
 * every review, so the selection never misrepresents the whole.
 */
export function featuredReviews(limit = 3): CustomerReview[] {
  return REVIEWS.filter((r) => (r.quote ?? "").trim().length > 0)
    .sort((a, b) => b.rating - a.rating || b.date.localeCompare(a.date))
    .slice(0, limit);
}
