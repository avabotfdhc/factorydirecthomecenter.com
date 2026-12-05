// Overstock homes (src/lib/overstock-homes.ts) are real units at a Champion
// plant, listed on /homes-on-sale/clearance. The list is hand-entered from a
// factory order, so these checks hold the rules a hand entry can break.
//
//   npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  OVERSTOCK_FOOTNOTE,
  OVERSTOCK_HOMES,
  OVERSTOCK_PRICE_EXTRAS,
  formatOverstockDate,
  formatOverstockPrice,
  overstockPriceNote,
  overstockThisMonth,
  overstockAvailability,
  overstockMonth,
} from "../src/lib/overstock-homes";
import { getAllPages } from "../src/lib/pages";

const source = readFileSync("src/lib/overstock-homes.ts", "utf8");
const page = readFileSync("src/app/homes-on-sale/clearance/page.tsx", "utf8");

test("the only dollar figure is the home's own clearance price, typed once as a number", () => {
  // Kyle, 2026-12-05: "Price the clearance home at $80,926 including the
  // upgrades and document fee." No figure is hand-typed into the data's text
  // or the pages; they format `price`.
  const feature = readFileSync("src/components/ClearanceFeature.tsx", "utf8");
  for (const text of [source, page, feature]) {
    assert.doesNotMatch(text.replace(/\/\/.*$/gm, ""), /\$\s?\d/, "a typed dollar figure");
  }
  const churchill = OVERSTOCK_HOMES.find((h) => h.id === "churchill-2848h32p06");
  if (churchill) {
    assert.equal(churchill.price, 80926);
    assert.equal(churchill.priceIncludes, "the upgrades and document fee");
    assert.equal(formatOverstockPrice(churchill.price!), "$80,926");
    // Kyle, 2026-12-05: the figure is already after the 25%, and the page says so.
    assert.equal(churchill.priceAfterDiscountPercent, 25);
    assert.equal(
      overstockPriceNote(churchill),
      "Price after the 25% discount, including the upgrades and document fee.",
    );
  }
  for (const home of OVERSTOCK_HOMES) {
    if (home.price !== undefined) assert.ok(Number.isInteger(home.price) && home.price > 0);
  }
  // wherever the price prints, what it leaves out prints beside it
  for (const text of [page, feature]) {
    assert.match(text, /formatOverstockPrice\(home\.price\)[\s\S]{0,400}overstockPriceNote\(home\)[\s\S]{0,120}OVERSTOCK_PRICE_EXTRAS/);
  }
  assert.equal(overstockThisMonth({ availableDate: "2026-12-16" }, "2026-12-05"), true);
  assert.equal(overstockThisMonth({ availableDate: "2026-12-16" }, "2027-01-02"), false);
});

test("an overstock home never claims to be on the lot or in stock", () => {
  for (const text of [source.replace(/\/\/.*$/gm, ""), page.replace(/\/\/.*$/gm, "")]) {
    assert.doesNotMatch(text, /in[- ]stock|on (our|the) lot/i);
  }
});

test("every overstock home has its images, a plan page slug and a real completion day", () => {
  for (const home of OVERSTOCK_HOMES) {
    assert.ok(existsSync(`public${home.image}`), `${home.id}: missing ${home.image}`);
    assert.ok(existsSync(`public${home.floorPlanImage}`), `${home.id}: missing ${home.floorPlanImage}`);
    assert.match(home.factoryCompleteDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(home.planSlug, /^[a-z0-9-]+$/);
    assert.ok(home.imageAlt.length > 20 && home.floorPlanAlt.length > 20);
    assert.ok(home.colors.length > 0 && home.options.length > 0 && home.standards.length > 0);
  }
});

test("Prime overstock homes name the Decatur plant, never Topeka", () => {
  for (const home of OVERSTOCK_HOMES.filter((h) => h.series === "Prime")) {
    assert.match(home.plant, /Decatur/);
    assert.doesNotMatch(home.plant, /Topeka/);
  }
});

test("the page is registered exactly while a home is listed, and renders the specs disclaimer", () => {
  const registered = getAllPages().some((p) => p.url === "/homes-on-sale/clearance");
  assert.equal(registered, OVERSTOCK_HOMES.length > 0);
  assert.match(page, /noindex: !HAS_HOMES/);
  assert.match(page, /<SpecsDisclaimer \/>/);
});

test("dates read as calendar dates", () => {
  assert.equal(formatOverstockDate("2026-12-09"), "December 9, 2026");
  assert.equal(overstockMonth("2026-12-09"), "December");
});

test("the availability line and its footnote are Kyle's wording, and both pages print them from the data", () => {
  assert.equal(overstockAvailability({ availableDate: "2026-12-16" }), "Available December 16 for immediate delivery");
  assert.equal(OVERSTOCK_FOOTNOTE, "See housing consultant for complete details or call us now!");
  for (const home of OVERSTOCK_HOMES) {
    assert.match(home.availableDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(home.availableDate >= home.factoryCompleteDate, `${home.id}: available before the plant finishes it`);
  }
  const feature = readFileSync("src/components/ClearanceFeature.tsx", "utf8");
  for (const text of [page, feature].map((t) => t.replace(/\/\/.*$/gm, ""))) {
    // the asterisk on the claim has its footnote on the same page, and neither is retyped
    assert.match(text, /\{availability\}\.?\*/);
    assert.match(text, /\*\{OVERSTOCK_FOOTNOTE\}/);
    assert.doesNotMatch(text, /December \d/);
    assert.doesNotMatch(text, /in[- ]stock|on (our|the) lot/i);
  }
  assert.match(readFileSync("src/app/homes-on-sale/page.tsx", "utf8"), /<ClearanceFeature \/>/);
});

test("Ava may state the clearance price and nothing near it (Kyle, 2026-12-05)", async () => {
  const { enforceReplyPolicy, PRICE_REDIRECT_REPLY } = await import("../src/lib/ava-guardrails");
  const { clearanceSection } = await import("../src/lib/ava-knowledge");
  const section = clearanceSection();
  assert.match(section, /Clearance price \$80,926\. Price after the 25% discount, including the upgrades and document fee\. Plus delivery, set-up and tax\./);
  assert.match(section, /Available December 16 for immediate delivery/);
  assert.match(section, /never say or imply the sale percentage comes off it again/);

  const ok = "The clearance Churchill is $80,926 after the 25% discount, including the upgrades and document fee, plus delivery, set-up and tax.";
  assert.equal(enforceReplyPolicy(ok).text, ok);
  // any other home figure is still swapped for the quote redirect
  for (const bad of ["That would be about $80,000.", "Retail was $107,901.", "It is $81k.", "The Brighton is $89,900."]) {
    assert.equal(enforceReplyPolicy(bad).text, PRICE_REDIRECT_REPLY, bad);
  }
  assert.equal(OVERSTOCK_PRICE_EXTRAS, "Plus delivery, set-up and tax.");
});
