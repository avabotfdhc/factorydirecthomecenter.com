// Marketing consent: the optional box on every lead form and the record filed
// with the lead (src/lib/marketing-consent.ts). No network.
//
//   npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import {
  MARKETING_CONSENT_VERSION,
  consentFullText,
  consentNoteLines,
  consentWording,
  resolveMarketingConsent,
} from "../src/lib/marketing-consent";

const ctx = { form: "Contact Form", pageUrl: "https://factorydirecthomescenter.com/contact-us", at: new Date("2026-12-07T22:30:00Z") };

test("a ticked box of the current version is YES, with the server's own wording", () => {
  const c = resolveMarketingConsent({ given: true, version: MARKETING_CONSENT_VERSION, lang: "en", text: "forged words" }, ctx);
  assert.equal(c.status, "yes");
  assert.equal(c.given, true);
  assert.equal(c.text, consentFullText(MARKETING_CONSENT_VERSION, "en"));
  assert.ok(!c.text?.includes("forged"));
  assert.equal(c.at, "2026-12-07T22:30:00.000Z");
});

test("an unticked box is NO; no box at all is NOT ASKED; an unknown version permits nothing", () => {
  assert.equal(resolveMarketingConsent({ given: false, version: MARKETING_CONSENT_VERSION, lang: "en" }, ctx).status, "no");
  assert.equal(resolveMarketingConsent(undefined, ctx).status, "not-asked");
  assert.equal(resolveMarketingConsent("yes", ctx).status, "not-asked");
  const unknown = resolveMarketingConsent({ given: true, version: "1999-01-01", lang: "en" }, ctx);
  assert.equal(unknown.status, "not-asked");
  assert.equal(unknown.given, false);
  // "true" as a string is not a tick
  assert.equal(resolveMarketingConsent({ given: "true", version: MARKETING_CONSENT_VERSION }, ctx).status, "no");
});

test("Spanish wording is filed in Spanish; any other language falls back to English", () => {
  assert.match(resolveMarketingConsent({ given: true, version: MARKETING_CONSENT_VERSION, lang: "es" }, ctx).text ?? "", /^Sí, envíenme/);
  assert.equal(resolveMarketingConsent({ given: true, version: MARKETING_CONSENT_VERSION, lang: "my" }, ctx).lang, "en");
});

test("the wording covers calls, texts incl. autodialed, email, STOP, no purchase condition, privacy policy", () => {
  const en = consentFullText(MARKETING_CONSENT_VERSION, "en") ?? "";
  for (const s of ["Factory Direct Homes Center LLC", "calls", "text messages", "emails", "autodialer", "prerecorded or artificial",
                   "AI-generated", "Do Not Call", "subscriber or regular user", "not a condition of any purchase",
                   "replying STOP", "END, CANCEL, QUIT, REVOKE, OPT OUT or UNSUBSCRIBE", "any other reasonable means",
                   "HELP", "unsubscribe link", "Message frequency varies", "Message and data rates may apply",
                   "Privacy Policy", "Text Message Terms"]) {
    assert.ok(en.includes(s), `wording missing "${s}"`);
  }
  const es = consentFullText(MARKETING_CONSENT_VERSION, "es") ?? "";
  for (const s of ["STOP", "HELP", "marcación automática", "no es condición", "No Llamar", "medio razonable",
                   "Política de privacidad", "Términos de mensajes de texto"]) assert.ok(es.includes(s), s);
});

test("the rendered pieces put back together are exactly the filed wording", () => {
  for (const lang of ["en", "es"] as const) {
    const w = consentWording(lang);
    assert.equal(`${w.label} ${w.parts.map((p) => p.text).join("")}`, consentFullText(MARKETING_CONSENT_VERSION, lang));
    assert.deepEqual(w.parts.filter((p) => p.href).map((p) => p.href), ["/privacy", "/privacy#text-messages"]);
  }
});

test("DealerTide note: first line is the verdict; wording only filed for YES", () => {
  const yes = consentNoteLines(resolveMarketingConsent({ given: true, version: MARKETING_CONSENT_VERSION, lang: "en" }, ctx));
  assert.match(yes[0], /^MARKETING CONSENT: YES/);
  assert.ok(yes.some((l) => l.includes("2026-12-07T22:30:00.000Z") && l.includes("Contact Form") && l.includes("/contact-us")));
  assert.ok(yes.some((l) => l.startsWith("Consent wording:") && l.includes("replying STOP")));
  const no = consentNoteLines(resolveMarketingConsent({ given: false, version: MARKETING_CONSENT_VERSION, lang: "en" }, ctx));
  assert.match(no[0], /^MARKETING CONSENT: NO/);
  assert.ok(!no.some((l) => l.startsWith("Consent wording:")));
  assert.match(consentNoteLines(resolveMarketingConsent(null, ctx))[0], /^MARKETING CONSENT: NOT ASKED/);
});

// Every form that posts a lead must show the box and send what it says. A
// source scan, because CI renders no pages.
test("every lead form renders the box and sends marketingConsent", () => {
  const root = resolve(import.meta.dirname, "..");
  const files = [
    "src/app/contact-us/ContactForm.tsx",
    "src/components/QuoteModal.tsx",
    "src/components/SaleClaimForm.tsx",
    "src/components/SalesAlertForm.tsx",
    "src/components/EmailBrochureForm.tsx",
    "src/components/ExitIntentPopup.tsx",
    "src/components/HomeDesigner.tsx",
    "src/components/PriceQuoteModal.tsx",
    "src/components/LeadCaptureForm.tsx",
  ];
  for (const f of files) {
    const src = readFileSync(resolve(root, f), "utf8");
    assert.ok(src.includes("<MarketingConsentBox"), `${f} does not render the consent box`);
    assert.match(src, /marketingConsentFromForm\(/, `${f} does not read the box`);
    assert.match(src, /marketingConsent,/, `${f} does not send marketingConsent`);
  }
  // Any component that posts to /api/leads and is not in the list above is a
  // new form: add the box to it, then add it here.
  const posting = readdirSync(resolve(root, "src/components"))
    .filter((n) => n.endsWith(".tsx"))
    .filter((n) => readFileSync(resolve(root, "src/components", n), "utf8").includes('fetch("/api/leads"'))
    .map((n) => `src/components/${n}`);
  for (const f of posting) assert.ok(files.includes(f), `${f} posts a lead but is not covered by the consent box`);
});

test("the box is never pre-ticked or required", () => {
  const src = readFileSync(resolve(import.meta.dirname, "../src/components/MarketingConsentBox.tsx"), "utf8");
  assert.match(src, /defaultChecked=\{false\}/);
  assert.ok(!/\brequired\b(?!\s*to)/.test(src.replace(/\/\/.*$/gm, "")), "the consent box must not be required");
  assert.ok(!/\bchecked\b\s*(=|$)/m.test(src.replace(/\/\/.*$/gm, "")), "the consent box must not be checked by default");
});
