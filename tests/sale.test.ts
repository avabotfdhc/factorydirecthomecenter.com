import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { saleAmount, saleDeadlineLabel, saleScope, saleStatusForDay, saleTerms } from "../src/lib/sale";
import { saleSection } from "../src/lib/ava-knowledge";

// October 2026 (Kyle): 20% off MSRP base price on every new Champion home
// as advertised Oct 1–3, raised to 25% from Oct 4 (2026-10-04). Signed and
// deposited by October 31, October production.
test("October 2026 runs 20% through Oct 3, then 25% off every home through Oct 31", () => {
  const early = saleStatusForDay("2026-10-02");
  assert.equal(early.discountPercent, 20);
  assert.equal(early.nextPhase?.discountPercent, 25);
  for (const day of ["2026-10-04", "2026-10-15", "2026-10-31"]) {
    const s = saleStatusForDay(day);
    assert.equal(s.active, true, day);
    assert.equal(s.discountPercent, 25, day);
    assert.equal(s.allHomes, true);
    assert.equal(s.productionMonth, "October 2026");
    assert.equal(s.endDateLabel, "October 31, 2026");
    // November continues at the same rate, but it is a new offer (its own
    // deadline and production month), not a rate change to announce.
    assert.equal(s.nextPhase, null);
  }
  assert.equal(saleStatusForDay("2026-10-29").endingSoon, true);
  assert.equal(saleStatusForDay("2026-10-31").daysLeft, 1);
  const octTerms = saleTerms(saleStatusForDay("2026-10-31")).join(" ");
  assert.match(octTerms, /deposit received by October 31, 2026/);
  assert.match(octTerms, /authorized for production in October 2026/);
});

// November 2026 (Kyle, 2026-10-31): same terms as October, November production,
// signed and deposited by November 30. Without this row the sale pages would
// have switched to "this offer has ended" on November 1.
test("November 2026 continues at 25% off every home through Nov 30, then ends", () => {
  for (const day of ["2026-11-01", "2026-11-15", "2026-11-30"]) {
    const s = saleStatusForDay(day);
    assert.equal(s.active, true, day);
    assert.equal(s.discountPercent, 25, day);
    assert.equal(s.allHomes, true);
    assert.equal(s.productionMonth, "November 2026");
    assert.equal(s.endDateLabel, "November 30, 2026");
    assert.equal(s.nextPhase, null);
  }
  const terms = saleTerms(saleStatusForDay("2026-11-10")).join(" ");
  assert.match(terms, /deposit received by November 30, 2026/);
  assert.match(terms, /authorized for production in November 2026/);
});

test("an every-home offer is not worded as 'up to' or 'select'", () => {
  const oct = saleStatusForDay("2026-10-10");
  assert.equal(saleAmount(oct), "25%");
  assert.equal(saleScope(oct), "every Champion floor plan we carry");
  const sep = saleStatusForDay("2026-09-20");
  assert.equal(saleAmount(sep), "up to 25%");
  assert.equal(saleScope(sep), "select new Champion floor plans");
});

test("the terms carry the deadline, production month and the no-financing line", () => {
  const terms = saleTerms(saleStatusForDay("2026-10-10")).join(" ");
  assert.match(terms, /25% off the retail base price on every Champion Home Builders/);
  assert.match(terms, /deposit received by October 31, 2026/);
  assert.match(terms, /authorized for production in October 2026/);
  assert.match(terms, /does not provide, arrange or broker financing/);
  assert.match(terms, /signed purchase agreement governs/);
  assert.doesNotMatch(terms, /credit approval/i);
});

// December 2026 (Kyle, 2026-12-02): "Home for the Holidays Sales Event", 25%
// off the retail base price of every Champion floor plan we carry. A signed
// order and deposit lock it in; he named no production-month condition.
test("December 2026 runs the Home for the Holidays event at 25% through Dec 31", () => {
  for (const day of ["2026-12-01", "2026-12-15", "2026-12-31"]) {
    const s = saleStatusForDay(day);
    assert.equal(s.active, true, day);
    assert.equal(s.name, "Home for the Holidays Sales Event");
    assert.equal(s.discountPercent, 25, day);
    assert.equal(s.allHomes, true);
    assert.equal(s.productionMonth, "");
    assert.equal(s.endDateLabel, "December 31, 2026");
    // Christmas look on the bar, the homepage band and the sale page (Kyle, 2026-12-02).
    assert.equal(s.theme, "christmas");
  }
  // The look belongs to the phase: no theme before it or once it has ended.
  assert.equal(saleStatusForDay("2026-11-30").theme, null);
  assert.equal(saleStatusForDay("2027-01-01").theme, null);
  const terms = saleTerms(saleStatusForDay("2026-12-10")).join(" ");
  assert.match(terms, /deposit received by December 31, 2026\. Production/);
  assert.doesNotMatch(terms, /authorized for production/);
  assert.equal(saleStatusForDay("2027-01-01").active, false);
});

// Kyle, 2026-12-02: Champion does not set a suggested retail price, so the
// reference figure is our own retail price and must be named that way; the
// offer covers every Champion Home Builders floor plan we carry and is
// subject to change and availability; and because the same discount may run
// again next month, nothing may read as a last chance.
test("the offer is worded as retail, never MSRP, and carries the subject-to line", () => {
  for (const day of ["2026-10-10", "2026-12-10"]) {
    const status = saleStatusForDay(day);
    const terms = saleTerms(status).join(" ");
    assert.doesNotMatch(terms, /MSRP|Manufacturer's Suggested/i, day);
    assert.match(terms, /own list price for the base home/);
    assert.match(terms, /set by the dealership, not by the manufacturer/);
    assert.match(terms, /every Champion Home Builders manufactured and modular floor plan we carry/);
    assert.match(terms, /subject to change and subject to availability/);
    const ava = saleSection(status);
    assert.doesNotMatch(ava.replace(/Never say "MSRP" or "manufacturer's suggested retail price"\./, ""), /MSRP|suggested retail/i, day);
    assert.doesNotMatch(ava, /days? left|ending soon —|Ends /);
  }
});

test("the deadline label states the dates and never counts down", () => {
  assert.equal(saleDeadlineLabel(saleStatusForDay("2026-12-10")), "Through December 31, 2026");
  assert.equal(saleDeadlineLabel(saleStatusForDay("2026-12-31")), "Through December 31, 2026");
  assert.equal(saleDeadlineLabel(saleStatusForDay("2027-01-05")), "Ended December 31, 2026");
});

test("public sale copy carries no MSRP, limited-time or last-chance wording", () => {
  const files = [
    "src/components/SaleDisclaimer.tsx",
    "src/components/ExitIntentPopup.tsx",
    "src/components/AnnouncementBar.tsx",
    "src/components/HolidaySale.tsx",
    "src/components/SaleSpotlight.tsx",
    "src/components/PlanSaleNotice.tsx",
    "src/components/ClearanceFeature.tsx",
    "src/components/AvaChatWidget.tsx",
    "src/components/Pricing.tsx",
    "src/app/homes-on-sale/page.tsx",
    "src/app/homes-on-sale/AllSaleHomesTable.tsx",
    "src/app/homes-on-sale/SaleHomesGrid.tsx",
    "src/app/homes-on-sale/clearance/page.tsx",
    "src/app/homes-on-sale/details/[slug]/page.tsx",
    "src/app/terms/page.tsx",
    "src/app/page.tsx",
  ];
  for (const file of files) {
    const text = readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line))
      .join("\n");
    // Case-sensitive: `msrp` is still the field name in the price data.
    assert.doesNotMatch(text, /\bMSRP\b/, file);
    assert.doesNotMatch(text, /suggested retail/i, file);
    assert.doesNotMatch(text, /limited[- ]time|last chance|don.t miss out|days left|ends (today|tomorrow)/i, file);
  }
});

// ---- Sale FAQs, structured data and the llms.txt section (2026-12-02) ----

test("sale FAQs come from the running terms and carry no dollar figure or pressure wording", async () => {
  const { saleFaqs, saleStatusForDay } = await import("../src/lib/sale");
  const faqs = saleFaqs(saleStatusForDay("2026-12-10"));
  assert.equal(faqs.length, 4);
  const text = faqs.map((f) => `${f.question} ${f.answer}`).join(" ");
  assert.match(text, /25% off the retail base price/);
  assert.match(text, /December 31, 2026/);
  assert.match(text, /subject to change and subject to availability/i);
  assert.doesNotMatch(text, /\$\d/);
  assert.doesNotMatch(text, /\bMSRP\b|limited time|last chance|days left|don.t miss/i);
  assert.deepEqual(saleFaqs(saleStatusForDay("2027-02-15")), []);
});

test("the sale page graph is a WebPage plus an Offer sold by the canonical business, with no price", async () => {
  const { saleSchemaGraph } = await import("../src/lib/sale-schema");
  const { saleStatusForDay } = await import("../src/lib/sale");
  const { BUSINESS_ID } = await import("../src/lib/business");
  const graph = saleSchemaGraph(saleStatusForDay("2026-12-10"));
  assert.ok(graph);
  const nodes = graph["@graph"] as Array<Record<string, unknown>>;
  const page = nodes.find((n) => n["@type"] === "WebPage");
  const offer = nodes.find((n) => n["@type"] === "Offer");
  assert.ok(page && offer);
  assert.deepEqual(page.mainEntity, { "@id": offer["@id"] });
  assert.equal(offer.validFrom, "2026-12-01");
  assert.equal(offer.validThrough, "2026-12-31");
  assert.equal((offer.offeredBy as Record<string, unknown>)["@id"], BUSINESS_ID);
  const json = JSON.stringify(graph);
  assert.doesNotMatch(json, /"price"|\$\d|SaleEvent|"Event"|"Product"/);
  assert.equal(saleSchemaGraph(saleStatusForDay("2027-02-15")), null);
});

test("llms.txt names the running sale and drops the section when none is running", async () => {
  const { buildLlmsText } = await import("../src/lib/llms-text");
  const { saleStatusForDay } = await import("../src/lib/sale");
  const during = buildLlmsText(saleStatusForDay("2026-12-10"));
  assert.match(during, /## Current sales event/);
  assert.match(during, /25% off the retail base price/);
  assert.doesNotMatch(buildLlmsText(saleStatusForDay("2027-02-15")), /## Current sales event/);
});

// ---- The twelve spotlight homes and their prices (Kyle, 2026-12-03) ----

test("the spotlight is twelve homes whose sale price is the sheet's retail less the running discount", async () => {
  const { spotlightHomes, pickSpotlightPhoto } = await import("../src/lib/sale-spotlight");
  const { saleStatusForDay } = await import("../src/lib/sale");
  const homes = spotlightHomes(saleStatusForDay("2026-12-10"));
  assert.equal(homes.length, 12);
  assert.equal(homes.filter((h) => h.listing.series === "Aspire").length, 6);
  assert.equal(homes.filter((h) => h.listing.series === "Prime").length, 6);
  for (const h of homes) {
    assert.equal(h.salePrice, Math.round(h.retail * 0.75), h.title);
    assert.ok(h.listing.slug, h.title);
  }
  const brighton = homes.find((h) => h.title === "Aspire Brighton");
  assert.deepEqual([brighton?.retail, brighton?.salePrice, brighton?.size], [115069, 86302, "28 x 52"]);
  assert.equal(homes[0].title, "Aspire 14x52 Single Wide");
  assert.deepEqual(spotlightHomes(saleStatusForDay("2027-02-15")), []);
  // an exterior wins, a drawing never does
  assert.equal(pickSpotlightPhoto(["a/x-floorplan.webp", "a/x-kitchen.jpg", "a/x-exterior-1.webp"]), "a/x-exterior-1.webp");
  assert.equal(pickSpotlightPhoto(["a/x-opt2.webp", "a/x-kitchen.jpg"]), "a/x-kitchen.jpg");
  assert.equal(pickSpotlightPhoto(["a/previews/112AP-X-SALES.jpg"]), "");
  // Champion's "main image" is often a drawing; a named room beats it
  assert.equal(pickSpotlightPhoto(["a/legacy/x-1676h32091.webp", "a/x-main-image.jpg", "a/x-kitchen-1.jpg"]), "a/x-kitchen-1.jpg");
  // the bucket is called floor-plans; that must not make every photo a drawing
  const bucket = "https://x.supabase.co/storage/v1/object/public/floor-plans/";
  assert.equal(pickSpotlightPhoto([`${bucket}aspire/M/plans/m-floorplan.webp`, `${bucket}legacy/monroe-2840h32024.webp`]), `${bucket}legacy/monroe-2840h32024.webp`);
});

test("the sale page keeps the exclusions beside the offer while the full terms are collapsed", () => {
  const page = readFileSync("src/app/homes-on-sale/page.tsx", "utf8");
  const hero = page.slice(page.indexOf("<h1"), page.indexOf("saleDeadlineLabel(sale)"));
  assert.match(hero, /Options,\s+delivery, set-up, site work, taxes and fees are extra/);
  assert.match(hero, /SALE_SUBJECT_TO/);
  assert.match(page, /<details[\s\S]*<SaleDisclaimer variant="full" \/>/);
});

// ---- Spotlight dollar figures are off (Kyle, 2026-12-03: "pull down all pricing") ----
test("the spotlight cards publish no dollar figure while SHOW_SPOTLIGHT_PRICES is off", async () => {
  const { SHOW_SPOTLIGHT_PRICES, SHOW_SALE_PRICES } = await import("../src/lib/price-visibility");
  assert.equal(SHOW_SPOTLIGHT_PRICES, false);
  assert.equal(SHOW_SALE_PRICES, false);
  const fs = await import("node:fs");
  const src = fs.readFileSync(new URL("../src/components/SaleSpotlight.tsx", import.meta.url), "utf8");
  // every formatUsd call sits inside the SHOW_SPOTLIGHT_PRICES branch
  const gate = src.indexOf("{SHOW_SPOTLIGHT_PRICES ? (");
  const elseBranch = src.indexOf(") : (", gate);
  assert.ok(gate > 0 && elseBranch > gate);
  for (const m of src.matchAll(/formatUsd\(/g)) {
    assert.ok(m.index! > gate && m.index! < elseBranch, "formatUsd outside the price gate");
  }
});

// ---- The offer is on every floor plan, and says so (Kyle, 2026-12-05) ----
test("no sale copy counts twelve homes, and every plan page carries the running offer", () => {
  const spotlight = readFileSync("src/components/SaleSpotlight.tsx", "utf8")
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line))
    .join("\n");
  assert.doesNotMatch(spotlight, /\b(12|twelve) homes\b/i, "the 25% is on every floor plan, not twelve");
  assert.match(spotlight, /Every Floor Plan Is \{amount\} Off Retail/);

  const planPage = readFileSync("src/app/floor-plans/[slug]/page.tsx", "utf8");
  assert.match(planPage, /<PlanSaleNotice sale=\{getSaleStatus\(\)\} \/>/);
  const notice = readFileSync("src/components/PlanSaleNotice.tsx", "utf8");
  // only an every-plan offer may be claimed on an arbitrary plan page
  assert.match(notice, /!sale\.active \|\| !sale\.allHomes/);
  assert.match(notice, /SALE_SUBJECT_TO/);
  assert.match(notice, /Options, delivery, set-up,\s+site work, taxes and fees are extra/);
  assert.doesNotMatch(notice, /\$\s?\d|formatUsd/);

  // on the homepage the sale cards come before the steps and the hero
  const home = readFileSync("src/app/page.tsx", "utf8");
  const themed = home.slice(home.indexOf("<HolidaySaleHeadline"), home.indexOf("<ParallaxHeroSection belowSale"));
  assert.match(themed, /<SaleSpotlight[^>]*underHeadline[\s\S]*<HolidaySaleSteps/);
});
