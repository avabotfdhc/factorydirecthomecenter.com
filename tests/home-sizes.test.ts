// Home-size pages (/home-sizes, /home-sizes/<size>) and the Ohio / Michigan
// service pages added 2026-12-12 after the competitor review.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { ApiFloorPlan } from "../src/lib/api-content";
import { HOME_SIZES, planBox, plansOfSize, sizeRows, sizeLinksFor, homeSizeBySlug } from "../src/lib/home-sizes";
import { sitePages } from "../src/lib/pages";

const plan = (over: Partial<ApiFloorPlan>): ApiFloorPlan => ({
  slug: "aspire-1676h32107",
  name: "1676H32107",
  title: "",
  price: "",
  sqft: 1216,
  beds: 3,
  baths: 2,
  image: "",
  brand: "Champion",
  homeType: "Single Wide",
  series: "Aspire",
  ...over,
});

test("the box size comes from the width/length columns, else from the model code", () => {
  assert.deepEqual(planBox(plan({ widthFt: 16, lengthFt: 76 })), { width: 16, length: 76 });
  assert.deepEqual(planBox(plan({ modelNumber: "2848H32P06" })), { width: 28, length: 48 });
  assert.deepEqual(planBox(plan({ modelNumber: "", slug: "aspire-1660h32040" })), { width: 16, length: 60 });
  // A named Prime plan with no code anywhere has no box, and is not guessed.
  assert.equal(planBox(plan({ modelNumber: "", slug: "prime-churchill" })), null);
  // A code that is not a box size is refused.
  assert.equal(planBox(plan({ modelNumber: "1299H32000" })), null);
});

test("a size page lists only HUD-code plans of exactly that box", () => {
  const plans = [
    plan({ slug: "a", widthFt: 16, lengthFt: 76 }),
    plan({ slug: "b", widthFt: 16, lengthFt: 72 }),
    plan({ slug: "c", widthFt: 16, lengthFt: 76, homeType: "Modular" }),
  ];
  assert.deepEqual(plansOfSize(plans, { width: 16, length: 76 }).map((p) => p.slug), ["a"]);
});

test("the hub's rows are sorted and link only sizes that have a page", () => {
  const rows = sizeRows([
    plan({ slug: "a", widthFt: 28, lengthFt: 56, homeType: "Multi-Section", sqft: 1493 }),
    plan({ slug: "b", widthFt: 14, lengthFt: 40, sqft: 532 }),
    plan({ slug: "c", widthFt: 16, lengthFt: 76, sqft: 1216 }),
  ]);
  assert.deepEqual(rows.map((r) => `${r.width}x${r.length}`), ["14x40", "16x76", "28x56"]);
  assert.equal(rows[0].slug, undefined);
  assert.equal(rows[1].slug, "16x76");
});

test("size links leave out sizes with no plan", () => {
  const links = sizeLinksFor([plan({ widthFt: 16, lengthFt: 76 })]);
  assert.deepEqual(links.map((l) => l.href), ["/home-sizes/16x76"]);
});

test("every size page is a real box and is registered", () => {
  const urls = new Set(sitePages.map((p) => p.url));
  assert.ok(urls.has("/home-sizes"));
  for (const s of HOME_SIZES) {
    assert.equal(s.slug, `${s.width}x${s.length}`);
    assert.equal(homeSizeBySlug(s.slug), s);
    assert.ok(urls.has(`/home-sizes/${s.slug}`), `${s.slug} missing from the page registry`);
  }
});

test("size and state pages publish no dollar figure and claim no site work", () => {
  for (const f of [
    "src/app/home-sizes/page.tsx",
    "src/app/home-sizes/[size]/page.tsx",
    "src/app/locations/ohio/page.tsx",
    "src/app/locations/michigan/page.tsx",
    "src/app/locations/StateServicePage.tsx",
  ]) {
    const src = readFileSync(f, "utf8");
    assert.doesNotMatch(src, /\$\d/, `${f} prints a dollar figure`);
    assert.doesNotMatch(src, /we (set up|install|verify|check) (your|the)/i, `${f} claims site work`);
  }
});

test("the state pages are registered, sourced and render the contractor notice", () => {
  const urls = new Set(sitePages.map((p) => p.url));
  for (const st of ["ohio", "michigan"]) {
    assert.ok(urls.has(`/locations/${st}`));
    const src = readFileSync(`src/app/locations/${st}/page.tsx`, "utf8");
    assert.match(src, /Facts checked against public sources on \d{4}-\d{2}-\d{2}/);
    assert.doesNotMatch(src, /\d+ miles? from/i, "no per-place mileage on the state pages");
  }
  assert.match(readFileSync("src/app/locations/StateServicePage.tsx", "utf8"), /<NoRecommendationNotice/);
});
