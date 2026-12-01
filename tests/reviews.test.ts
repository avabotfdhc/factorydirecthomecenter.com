// Customer reviews are real or absent, and they never become schema.
//
// src/lib/reviews.ts holds the reviews copied verbatim from the Google
// Business Profile. These checks keep the rows honest in shape (a name, a
// rating a person can give, a real date, a link) and keep the computed
// aggregate over ALL of them, so the figure shown beside the quotes is the
// listing's figure, not a flattering subset. They also pin that nothing turns
// the rows into Review/AggregateRating markup: Google treats a business's
// reviews on its own site as self-serving and ineligible, whatever the source.
//
//   npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { REVIEWS, featuredReviews, reviewStats, GOOGLE_REVIEWS_PAGE } from "../src/lib/reviews";

const PLACEHOLDER_NAMES = ["David B.", "Sarah M.", "James T."];

test("every review is attributable: a name, 1–5 stars, an ISO date after opening, a link", () => {
  for (const r of REVIEWS) {
    assert.ok(r.name.trim().length > 1, "a reviewer name");
    assert.ok(!PLACEHOLDER_NAMES.includes(r.name), `${r.name} was placeholder copy`);
    assert.ok(Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5, `${r.name}: rating ${r.rating}`);
    assert.match(r.date, /^\d{4}-\d{2}-\d{2}$/, `${r.name}: ISO date`);
    assert.ok(r.date >= "2024-11-01", `${r.name}: reviewed before the dealership opened`);
    assert.ok(r.url && /^https:\/\/(search\.google\.com|www\.google\.com|maps\.app\.goo\.gl|g\.page)\//.test(r.url), `${r.name}: link to Google`);
  }
  assert.match(GOOGLE_REVIEWS_PAGE, /^https:\/\/search\.google\.com\/local\/reviews\?placeid=/);
});

test("the aggregate is computed over every review, low ones included", () => {
  const stats = reviewStats();
  assert.ok(stats, "reviews exist");
  assert.equal(stats.reviewCount, REVIEWS.length);
  const mean = REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length;
  assert.equal(stats.ratingValue, Math.round(mean * 10) / 10);
  // The rows copied on 2026-12-01 carry a 3-star review and a rating-only one;
  // the aggregate must reflect both, matching the listing's 4.6 of 5.
  assert.ok(REVIEWS.some((r) => r.rating < 5), "the low review is kept");
  assert.ok(REVIEWS.some((r) => !r.quote), "the rating-only review is kept");
});

test("featured reviews all carry text, are at most three, and rank by rating then recency", () => {
  const featured = featuredReviews();
  assert.ok(featured.length > 0 && featured.length <= 3);
  for (const r of featured) assert.ok((r.quote ?? "").trim().length > 0, `${r.name} has no text to quote`);
  for (let i = 1; i < featured.length; i++) {
    const a = featured[i - 1], b = featured[i];
    assert.ok(a.rating > b.rating || (a.rating === b.rating && a.date >= b.date), "order");
  }
  assert.equal(featuredReviews(1).length, 1);
});

test("no page turns the reviews into Review or AggregateRating markup", () => {
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx?$/.test(entry.name)) {
        const rel = relative(process.cwd(), full).split(sep).join("/");
        if (rel === "src/lib/seo.ts") continue; // the generators themselves, uncalled
        const source = readFileSync(full, "utf8").replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
        if (/structuredData\.(review|aggregateRating)\(|"@type":\s*"(AggregateRating|Review)"/.test(source)) offenders.push(rel);
      }
    }
  };
  walk(resolve(process.cwd(), "src"));
  assert.deepEqual(offenders, [], "self-serving review markup is ineligible on Google and reads as gaming; show the quotes, link the listing");
});
