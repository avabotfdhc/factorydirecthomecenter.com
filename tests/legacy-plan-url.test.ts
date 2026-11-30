// Old plan URLs 301 to the home they name, and nothing else does (2026-11-29).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { resolveLegacyPlanSlug } from "../src/lib/legacy-plan-url";

const plans = [
  { slug: "aspire-woodward-2856h32103", modelNumber: "2856H32103" },
  { slug: "aspire-woodward-2856m32103", modelNumber: "2856M32103" },
  { slug: "aspire-woodward-2860h32104", modelNumber: "2860H32104" },
  { slug: "aspire-1676h32107", modelNumber: "1676H32107" },
  { slug: "aspire-odyssey-3268m32394", modelNumber: "3268M32394" },
  { slug: "aspire-1636c11chc1", modelNumber: "1636C11CHC1" },
  { slug: "prime-ridge", modelNumber: "1676H32P01" },
  { slug: "prime-ridge-reverse-aisle", modelNumber: "1676H32P02" },
  { slug: "prime-richmond", modelNumber: "2856H42P01" },
  { slug: "prime-crown", modelNumber: "2856H42P01" },
  { slug: "prime-the-grand", modelNumber: "2868H42P01" },
];
const to = (slug: string) => resolveLegacyPlanSlug(slug, plans);

test("an old slug resolves by Champion's model code, whatever series word or family name it carried", () => {
  assert.equal(to("woodward-2856h32103"), "aspire-woodward-2856h32103");
  assert.equal(to("paramount-pontiac-2856h32103"), "aspire-woodward-2856h32103");
  assert.equal(to("dutch-aspire-westbrook-1676h32107"), "aspire-1676h32107");
  assert.equal(to("2856H32103"), "aspire-woodward-2856h32103");
  assert.equal(to("ridge-1676h32p01"), "prime-ridge");
  assert.equal(to("1636c11chc1"), "aspire-1636c11chc1");
});

test("a construction the catalogue does not carry lands on its twin", () => {
  assert.equal(to("aspire-odyssey-3268h32394"), "aspire-odyssey-3268m32394");
  assert.equal(to("aspire-1676m32107"), "aspire-1676h32107");
});

test("capitals alone are corrected", () => {
  assert.equal(to("Aspire-Woodward-2856H32103"), "aspire-woodward-2856h32103");
  assert.equal(to("PRIME-RIDGE"), "prime-ridge");
});

test("a home's own name resolves, and a family lands on its shortest HUD-code home", () => {
  assert.equal(to("ridge"), "prime-ridge");
  assert.equal(to("paramount-the-grand"), "prime-the-grand");
  // /brands/…/Sectionals/pierre → /floor-plans/pierre was a live 404 on 2026-11-29.
  assert.equal(to("woodward"), "aspire-woodward-2856h32103", "not the modular twin, not the 60-footer");
  assert.equal(to("aspire-woodward"), "aspire-woodward-2856h32103");
  assert.equal(to("odyssey"), "aspire-odyssey-3268m32394", "modular only when that is all there is");
});

test("a shared model code needs the name to settle it", () => {
  assert.equal(to("crown-2856h42p01"), "prime-crown");
  assert.equal(to("2856h42p01"), null);
});

test("everything else is still a 404: no blanket redirect, no loop", () => {
  for (const slug of ["nope", "floor-plans", "aspire-9999h99999", "aspire", "a", "", "%E0%A4%A", "x".repeat(200), "../admin", "woodward 2856h32103", "2856h32103-and-1676h32107"]) {
    assert.equal(to(slug), null, slug);
  }
  // A slug that is already current never redirects to itself.
  for (const p of plans) assert.equal(to(p.slug), null, p.slug);
});

test("both plan routes ask the resolver before answering 404", () => {
  for (const file of ["src/app/floor-plans/[slug]/page.tsx", "src/app/homes-on-sale/details/[slug]/page.tsx"]) {
    const src = readFileSync(resolve(import.meta.dirname, "..", file), "utf8");
    const at = src.indexOf("resolveLegacyPlanSlug(slug");
    assert.match(src.slice(at, at + 200), /isRedirected: isRedirectedPlanSlug/, `${file}: the resolver must be told which slugs already redirect`);
    assert.ok(at > 0, `${file} no longer resolves old plan URLs`);
    const after = src.slice(at, at + 400);
    assert.match(after, /permanentRedirect\(`\/floor-plans\/\$\{current\}`\)/, `${file}: the redirect must be permanent and to the plan page`);
    assert.match(after, /notFound\(\)/, `${file}: an unmatched URL must still 404`);
  }
});

test("a slug the site already redirects is never a destination, so the repo-only catalogue cannot loop", async () => {
  const { isRedirectedPlanSlug } = await import("../src/lib/redirected-plan-slugs");
  assert.equal(isRedirectedPlanSlug("dutch-aspire-warren-2852h32172"), true);
  assert.equal(isRedirectedPlanSlug("aspire-warren-2852h32172"), false);
  // Degraded catalogue: only the old alias is listed, and it redirects to the
  // very URL being asked for. Without the filter this is a permanent loop.
  const repoOnly = [{ slug: "dutch-aspire-warren-2852h32172", modelNumber: "2852H32172" }, { slug: "prime-ridge", modelNumber: "1676H32P01" }];
  assert.equal(resolveLegacyPlanSlug("aspire-warren-2852h32172", repoOnly, { isRedirected: isRedirectedPlanSlug }), null);
  assert.equal(resolveLegacyPlanSlug("warren", repoOnly, { isRedirected: isRedirectedPlanSlug }), null);
  assert.equal(resolveLegacyPlanSlug("ridge", repoOnly, { isRedirected: isRedirectedPlanSlug }), "prime-ridge");
});

test("from the sale-detail route, a slug that is exactly a current plan goes to that plan's page", () => {
  assert.equal(resolveLegacyPlanSlug("aspire-1676h32107", plans), null, "same route: no self-redirect");
  assert.equal(resolveLegacyPlanSlug("aspire-1676h32107", plans, { crossRoute: true }), "aspire-1676h32107");
  assert.equal(resolveLegacyPlanSlug("nope", plans, { crossRoute: true }), null);
});
