// Disclaimer coverage.
//
// Two separate promises, made in two different ways, and it is worth being
// precise about which is which:
//
//   1. The Regulation Z financing disclosure and the HUD notice are SITEWIDE,
//      because `Footer` renders `ComplianceDisclaimers` and the root layout
//      renders `Footer`. That is the whole mechanism — if either link in that
//      chain breaks, every page on the site silently loses both disclosures
//      and nothing else would notice.
//
//   2. The Champion specifications disclaimer belongs on a page only when that
//      page actually shows floor plans, renderings or specs. It was on the two
//      /floor-plans routes and nowhere else, so the homepage, the five series
//      pages, both sale routes and the configurator all displayed renderings
//      with no "may show optional features not included in the base price".
//
// A disclosure also has to be readable to be a disclosure, so the third test
// keeps the two colours that failed WCAG AA from coming back.
//
//   npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

test("the Reg Z and HUD disclosures reach every page through the root layout", () => {
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /<Footer\s*\/>/, "the root layout must render <Footer />");

  const footer = read("src/components/Footer.tsx");
  assert.match(
    footer,
    /<ComplianceDisclaimers/,
    "Footer must render <ComplianceDisclaimers /> — it is what puts the Reg Z and HUD notices on every page",
  );
});

// Components whose presence means the page is showing plans, renderings or
// specs. A page that renders one of these is making the claims the Champion
// specifications disclaimer qualifies.
const PLAN_MARKERS = [
  "FeaturedHomes",
  "FloorPlanCard",
  "FloorPlansGrid",
  "HomeDesigner",
  "HomeElevation",
  "SaleHomesGrid",
  "ClearanceFeature",
  "AllSaleHomesTable",
  "PriceTriple",
];

test("every public page that shows plans or renderings carries the specs disclaimer", () => {
  const offenders: string[] = [];

  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        // /admin is behind auth and is not a place a buyer reads claims.
        if (entry.name === "admin") continue;
        walk(full);
        continue;
      }
      if (entry.name !== "page.tsx") continue;

      const rel = relative(process.cwd(), full).split(sep).join("/");
      // The design system is a labelled specimen sheet, not a claim about a
      // home anyone can buy.
      if (rel === "src/app/design-system/page.tsx") continue;

      const source = readFileSync(full, "utf8");
      const showsPlans = PLAN_MARKERS.some((m) => source.includes(m));
      if (showsPlans && !source.includes("SpecsDisclaimer")) offenders.push(rel);
    }
  };
  walk(resolve(process.cwd(), "src/app"));

  assert.deepEqual(
    offenders,
    [],
    "these pages show floor plans, renderings or specs without rendering <SpecsDisclaimer />",
  );
});

test("the home-type landing pages render the specs disclaimer through their shared component", () => {
  // /single-wide-homes and /double-wide-homes hand the whole page to
  // HomeTypeLanding, so the page files carry no marker the scan above sees.
  const component = readFileSync(resolve(process.cwd(), "src/components/HomeTypeLanding.tsx"), "utf8");
  assert.ok(component.includes("<FloorPlansGrid") && component.includes("<SpecsDisclaimer"));
  for (const page of ["single-wide-homes", "double-wide-homes"]) {
    const source = readFileSync(resolve(process.cwd(), `src/app/${page}/page.tsx`), "utf8");
    assert.ok(source.includes("<HomeTypeLanding"), `${page} should render HomeTypeLanding`);
  }
});

test("the specs disclaimer is still rendered on the two floor-plan routes", () => {
  // These two are the reason the component exists; the marker scan above does
  // not catch the detail page, which renders one plan directly.
  for (const rel of ["src/app/floor-plans/page.tsx", "src/app/floor-plans/[slug]/page.tsx"]) {
    assert.ok(read(rel).includes("SpecsDisclaimer"), `${rel} must render <SpecsDisclaimer />`);
  }
});

test("a disclaimer is never set in a colour that fails WCAG AA on its own surface", () => {
  // Measured 2026-09-23 against the surfaces these actually render on:
  //   --color-gray-light #94a3b8 on cream #F8F7F4 → 2.39:1
  //   --color-gray       #64748b on cream        → 4.44:1
  //   --color-gray       #64748b on charcoal     → 3.07:1
  // All three are below the 4.5:1 AA threshold for body text. The replacements
  // are charcoal/70 on light (5.6:1), white/75 on dark (7.9:1) and gray-light
  // in the footer (5.71:1 on charcoal).
  const specs = read("src/components/SpecsDisclaimer.tsx");
  assert.ok(
    !specs.includes("--color-gray-light") && !specs.includes("text-[var(--color-gray)]"),
    "SpecsDisclaimer must not use --color-gray-light or --color-gray; both fail AA on the cream page background",
  );

  const compliance = read("src/components/ComplianceDisclaimer.tsx");
  assert.ok(
    !compliance.includes("text-[var(--color-gray)]"),
    "the Reg Z / HUD disclosures must not use --color-gray; it is 4.44:1 on cream and 3.07:1 in the footer",
  );
  assert.ok(
    !compliance.includes("text-[11px]"),
    "the Reg Z / HUD disclosures are set at 12px or above — 11px legal text is not conspicuous",
  );

  const footer = read("src/components/Footer.tsx");
  assert.ok(
    !/ComplianceDisclaimers[^>]*--color-gray\)/.test(footer),
    "the footer sits on charcoal, where --color-gray is 3.07:1; it must override with a colour that passes",
  );
});

// An HTML entity inside a JSX *expression* is a plain string, so React prints
// it verbatim: the sale page's own heading read "Don&rsquo;t Miss Out on These
// Savings" to every visitor. AGENTS.md already states this rule for blog
// titles and excerpts; it holds anywhere a string is interpolated.
test("no HTML entity is interpolated into JSX, where it would render literally", () => {
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(".tsx")) {
        const rel = relative(process.cwd(), full).split(sep).join("/");
        for (const [i, line] of readFileSync(full, "utf8").split("\n").entries()) {
          if (/\{[^}]*&(rsquo|lsquo|amp|quot|mdash|ndash|nbsp|hellip);/.test(line)) {
            offenders.push(`${rel}:${i + 1}`);
          }
        }
      }
    }
  };
  walk(resolve(process.cwd(), "src"));

  assert.deepEqual(
    offenders,
    [],
    "these lines put an HTML entity inside a JSX expression; use the real character (’ — …) instead",
  );
});

// FDHC sells the home and arranges delivery. The buyer owns site work, setup,
// foundations, utilities and the permits — that is the whole reason a quote
// here is not padded with them (Kyle, 2026-09-23: "Clients are responsible for
// all of their own site work, setup, and foundation work. Our model has not
// changed."). Copy that says otherwise is both a claim we cannot stand behind
// and a promise a buyer could rely on.
//
// /guides/zoning offered "free zoning checks" including "setback calculations",
// and five other pages said some form of "we verify zoning for your property".
// All removed 2026-09-23.
test("no page claims FDHC performs site work, setup, foundations or zoning verification", () => {
  const CLAIMS = [
    // "we (will|can|help) verify/check/evaluate ... zoning"
    /\b(we|our team)\b(?:(?!\byour\b)[^.\n;]){0,45}\b(verify|verifies|check|checks|evaluate|evaluates)\b(?:(?!\byour\b)[^.\n;]){0,40}\bzoning\b/i,
    // "we handle/perform/do ... site work | foundation | setup"
    /\b(we|our team)\b(?:(?!\byour\b)[^.\n;]){0,40}\b(perform|performs|handle|handles|install|installs|pour|pours|coordinate|coordinates|coordinating)\b(?:(?!\byour\b)[^.\n;]){0,40}\b(site work|site prep|foundation|footing|pier|setup|set-up|excavat|grading)\b/i,
    /free zoning check/i,
    /setback calculations/i,
  ];
  // "We recommend checking with the county" is advice, not a service, and
  // "we do not perform site work" is the disclaimer itself. The clause guards
  // above also stop a match running past a semicolon or a new subject, so
  // "We arrange transport; your contractor handles the site" reads correctly.
  const EXEMPT = /\b(we|our team)\b[^.\n]{0,20}\b(recommend|do not|don't|never|cannot|can't)\b/i;

  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
        const rel = relative(process.cwd(), full).split(sep).join("/");
        for (const [i, line] of readFileSync(full, "utf8").split("\n").entries()) {
          if (EXEMPT.test(line)) continue;
          if (CLAIMS.some((re) => re.test(line))) offenders.push(`${rel}:${i + 1}`);
        }
      }
    }
  };
  walk(resolve(process.cwd(), "src"));

  assert.deepEqual(
    offenders,
    [],
    "these lines say FDHC does site work, setup, foundations or zoning verification — the buyer's contractors do",
  );
});

// FDHC does not do financing (Kyle, 2026-09-23: "we don't do financing at all.
// Clients choose their own financial lender we provide them a list our clients
// have done business with in the past but we make no recommendations and we do
// not pull credit").
//
// This is the same family of claim as the site-work one, and it carries more
// legal weight: calling a lender a "partner", ranking one, or offering to
// arrange credit is what separates a dealer from a credit broker. The
// /financing page had "Our Lending Partners", "the nation's top manufactured
// home lenders" and "we help you compare options and choose the best fit" —
// while the lender table lower down on the SAME page carried the disclaimer
// saying we recommend nobody. The page contradicted itself. Fixed 2026-09-23.
test("no page offers financing, ranks a lender, or calls one a partner", () => {
  const CLAIMS: [RegExp, string][] = [
    [/\b(our|we[a-z']*)\s+lending partners?\b/i, "lenders are not our partners"],
    [/\bour lenders?\b/i, "they are not our lenders — the buyer chooses"],
    [/\bour\s+(?:primary|preferred|top|main|partner|recommended|best|go-to|chosen)\s+lenders?\b/i, "no lender is ours, primary or otherwise"],
    [/\bnation'?s top\b[^.\n]{0,30}\blender/i, "never rank lenders"],
    [/\bpreferred lender\b/i, "no preferred lender"],
    [/\b(we|our team)\b(?:(?!\byour\b)[^.\n;]){0,40}\b(offer|offers|provide|provides|arrange|arranges|broker|brokers)\b(?:(?!\byour\b)[^.\n;]){0,25}\bfinanc/i, "we do not offer or arrange financing"],
    [/\b(we|our team)\b(?:(?!\byour\b)[^.\n;]){0,40}\b(pull|pulls|run|runs|check|checks)\b[^.\n;]{0,15}\bcredit\b/i, "we never pull credit"],
    [/\b(we|our team)\b(?:(?!\byour\b)[^.\n;]){0,50}\b(best|right)\b(?:(?!\byour\b)[^.\n;]){0,20}\b(lenders?|loans?|financing|rates?)\b/i, "we make no recommendation"],
  ];
  // Denials are the point of the copy — and Ava's playbook states the rule by
  // quoting the banned phrase ('never say one is "our lender"'), so a line that
  // forbids something is not a line that claims it.
  const EXEMPT = /\b(we|our team)\b[^.\n]{0,28}\b(do not|don't|never|are not|aren't|is not|no part|take no)\b|\bnever say\b|\bRanking them is not\b/i;

  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      const rel = relative(process.cwd(), full).split(sep).join("/");
      // The design system is a labelled specimen sheet, not a public claim.
      if (rel === "src/app/design-system/page.tsx") continue;
      for (const [i, raw] of readFileSync(full, "utf8").split("\n").entries()) {
        // An HTML entity carries a semicolon, and the clause guards stop at
        // one — so "We&apos;ll connect you with the right lender" slipped
        // straight through the first version of this test. Flatten every
        // entity to a letter before matching; the guards care about clause
        // boundaries, not about apostrophes.
        const line = raw.replace(/&(?:[a-zA-Z]+|#\d+);/g, "'");
        if (EXEMPT.test(line)) continue;
        for (const [re, why] of CLAIMS) {
          if (re.test(line)) { offenders.push(`${rel}:${i + 1} — ${why}`); break; }
        }
      }
    }
  };
  walk(resolve(process.cwd(), "src"));

  assert.deepEqual(offenders, [], "these lines claim we do financing or recommend a lender");
});

// The "we…" sentence patterns above miss the shape that actually shipped: a
// lender card whose recommendation lives in a DATA FIELD rather than a
// sentence. /financing carried a `lendingPartners` array of five cards, each
// with `bestFor: "Home-only purchases, buyers without land"` rendered under a
// "Best for:" label — a per-lender ranking with no verb in it, sitting a few
// hundred pixels above the neutral table that says we recommend nobody.
// Removed 2026-09-23. A label is a recommendation whoever writes it, so the
// guard is proximity: a named lender and a "best for" label in the same block.
test("no lender is labelled best for anything", () => {
  // Proper names, not the generic word "lender" — "best for buyers without
  // land" describing a LOAN TYPE is buyer education and stays allowed. It is
  // naming a company next to it that turns it into a recommendation.
  const LENDER_NAMES = [
    /\b21st Mortgage\b/i, /\bInTerra Credit Union\b/i, /\bCascade Loans\b/i,
    /\bCredit Human\b/i, /\bFarmers Savings Bank\b/i, /\bLake Michigan Credit Union\b/i,
    /\bSuperior Choice\b/i, /\bWest Central Bank\b/i, /\bTriad Financial\b/i,
    /\bLocal Lenders\b/i,
  ];
  const RECOMMENDATION = /\bbest ?For\b|\bbest for\b|\brecommended for\b|\bideal for\b|\bperfect for\b|\btop pick\b|\bour (?:top|first) choice\b/i;
  const WINDOW = 8;

  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      const rel = relative(process.cwd(), full).split(sep).join("/");
      const lines = readFileSync(full, "utf8").split("\n");
      for (const [i, line] of lines.entries()) {
        if (!LENDER_NAMES.some((re) => re.test(line))) continue;
        const from = Math.max(0, i - WINDOW);
        const to = Math.min(lines.length, i + WINDOW + 1);
        for (let j = from; j < to; j++) {
          // The rule itself names the thing it forbids; that is not a claim.
          if (/\bnever\b|\bdo not\b|\bdon't\b|\bnot ranked\b/i.test(lines[j])) continue;
          if (RECOMMENDATION.test(lines[j])) {
            offenders.push(`${rel}:${j + 1} — "best for" next to ${lines[i].trim().slice(0, 40)}`);
            break;
          }
        }
      }
    }
  };
  walk(resolve(process.cwd(), "src"));

  assert.deepEqual(offenders, [], "a named lender must never carry a recommendation label");
});

// The claim that cost the most and showed the least: /financing published a
// `Service` node naming "Manufactured Home Financing" with the dealership as
// its `provider`. No visitor could see it and no copy guard could catch it —
// it told Google, and every answer engine reading the markup, that we are in
// the lending business. Removed 2026-09-23. The remaining Service nodes are
// all sales and delivery, which is what we actually do.
test("no Service schema names us as the provider of financing", () => {
  const MONEY = /\bfinanc|\bloan|\bcredit|\blend|\bmortgage/i;
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      const rel = relative(process.cwd(), full).split(sep).join("/");
      const lines = readFileSync(full, "utf8").split("\n");
      for (const [i, line] of lines.entries()) {
        if (!/structuredData\.service\(/.test(line)) continue;
        // The call's own argument object — name, description, provider.
        for (let j = i; j < Math.min(lines.length, i + 8); j++) {
          if (/^\s*(name|description):/.test(lines[j]) && MONEY.test(lines[j])) {
            offenders.push(`${rel}:${j + 1} — a Service we provide may not be a financial one`);
          }
          if (/\}\)/.test(lines[j]) && j > i) break;
        }
      }
    }
  };
  walk(resolve(process.cwd(), "src"));

  assert.deepEqual(offenders, [], "these Service nodes advertise a financial service in our name");
});

// Kyle, 2026-09-23: "We do not make decisions for anything not a lender or
// contractor — we provide information so the client can choose. No
// recommendations disclaimers are important and should be present every place
// that matters."
//
// The lender list had a disclaimer and the contractor referral list had none,
// on any of the fifteen pages that offered it. Same exposure, opposite
// treatment: an unqualified "our referral list of licensed and insured
// contractors" reads as a vouch for crews we do not hire, supervise or
// warrant. `NoRecommendationNotice` now sits on every page that names either
// list, and `ComplianceDisclaimers` carries the one-line version sitewide.
test("every page that offers the lender or contractor list says it is not a recommendation", () => {
  // Naming a list is the trigger. A page that merely says the buyer hires
  // their own contractors is stating the model, not offering a referral.
  const OFFERS_A_LIST = /[Cc]ontractor [Ll]ist|list of licensed and insured|list of setup contractors|lender list|\bLENDERS\b/;
  const RENDERS_NOTICE = /<NoRecommendationNotice/;

  const sources: [string, string][] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".tsx")) continue;
      const rel = relative(process.cwd(), full).split(sep).join("/");
      if (rel === "src/components/NoRecommendationNotice.tsx") continue;
      // The sitewide disclaimer itself names both lists; it is the notice, not an offer.
      if (rel === "src/components/ComplianceDisclaimer.tsx") continue;
      sources.push([rel, readFileSync(full, "utf8")]);
    }
  };
  walk(resolve(process.cwd(), "src/app"));
  walk(resolve(process.cwd(), "src/components"));

  // Eight city pages are three lines long: they hand their data to
  // CityLocationTemplate and render nothing else. The notice is in the
  // template, so credit a page that renders a component which carries it —
  // one level, which is all the delegation this tree actually uses.
  const carriers = sources
    .filter(([, src]) => RENDERS_NOTICE.test(src))
    .map(([rel]) => rel.split("/").pop()!.replace(/\.tsx$/, ""))
    .filter((name) => name !== "page");

  const missing = sources
    .filter(([, src]) => OFFERS_A_LIST.test(src))
    .filter(([, src]) =>
      !RENDERS_NOTICE.test(src) &&
      !carriers.some((c) => new RegExp(`<${c}[\\s/>]`).test(src)))
    .map(([rel]) => rel);

  assert.deepEqual(missing, [], "these pages offer the contractor or lender list with no no-recommendation notice");
});

// Kyle, 2026-10-19: "We do not make referrals but we can provide a list of
// contractors to help you but in no way are we referring or making
// recommendations on who you should use." So the word is gone from what a
// visitor or Ava can say: the list is "a list of licensed and insured
// contractors past customers have used", never a "referral list". Code names
// (referrals.ts, REFERRAL_NO_RECOMMENDATION) and comments are not copy and are
// left alone; attribution's "referral" medium is analytics jargon for a
// referring website and never reaches a page.
test("the site never calls the contractor or lender list a referral", () => {
  const bad: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!/\.(ts|tsx)$/.test(entry.name)) continue;
      const rel = relative(process.cwd(), full).split(sep).join("/");
      if (/src\/lib\/(attribution|lead-replay)\.ts$/.test(rel)) continue;
      readFileSync(full, "utf8").split("\n").forEach((line, i) => {
        const t = line.trim();
        if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*") || t.startsWith("{/*")) return;
        // A quoted "referral" is Ava being told never to say it.
        const code = line.replace(/@\/lib\/referrals/g, "").replace(/"referrals?"/g, "");
        if (/\breferrals?\b|\bReferrals?\b(?=\s)/.test(code)) bad.push(`${rel}:${i + 1}`);
      });
    }
  };
  walk(resolve(process.cwd(), "src"));
  assert.deepEqual(bad, [], "use \"a list of licensed and insured contractors\" — we do not make referrals");
});

// The sitewide half of the same promise. Footer -> ComplianceDisclaimers is
// the chain the first test in this file guards; this one keeps the referral
// line inside it, so a page nobody remembered to annotate still carries it.
test("the no-recommendation line reaches every page through the footer", () => {
  const compliance = read("src/components/ComplianceDisclaimer.tsx");
  assert.match(
    compliance,
    /<ReferralDisclaimer\s*\/>/,
    "ComplianceDisclaimers must render <ReferralDisclaimer /> — it is what puts the no-recommendation line on every page",
  );
  assert.match(
    compliance,
    /REFERRAL_NO_RECOMMENDATION/,
    "the wording must come from src/lib/referrals.ts, not be retyped here",
  );

  const referrals = read("src/lib/referrals.ts");
  for (const line of ["LENDER_NO_RECOMMENDATION", "CONTRACTOR_NO_RECOMMENDATION", "REFERRAL_NO_RECOMMENDATION"]) {
    assert.match(referrals, new RegExp(`export const ${line}\\b`), `${line} must stay the single source`);
  }
  // Whatever the wording becomes, it has to actually deny a recommendation.
  for (const [name, text] of Object.entries({ referrals })) {
    assert.match(text, /not a recommendation|recommends no lender/i, `${name} must state that the list is not a recommendation`);
  }
});

// Name them all, or name none.
//
// Kyle, 2026-09-23: "we don't do financing at all. Clients choose their own
// financial lender we provide them a list… but we make no recommendations."
// Ava's four-lender shortlist was fixed that day on exactly that rule. The
// sweep missed everywhere else: on 2026-09-25 the same four names — 21st
// Mortgage, Triad, Credit Human, Lake Michigan CU — were still typed into the
// homepage FAQ, `faqs.ts`, `about`, the financing calculator's disclaimer,
// `blog.ts`, the privacy policy ("financing partners") and five blog posts.
// The homepage answer also still said we "work with" them and could "arrange
// land-home packages".
//
// A subset is a recommendation with the verb removed. Four names out of ten,
// repeated across the site, is the shortlist the buyer's signed authorization
// ("this selection was not referred or suggested") says does not exist. So the
// rule is absolute and mechanical: a file may name lenders only if it names
// every one of them. `lenders.ts` is the list itself; `ava-knowledge.ts`
// enumerates all ten on purpose.
test("no file names a subset of the lenders", () => {
  const names = [...readFileSync("src/lib/lenders.ts", "utf8").matchAll(/^\s*name: "([^"]+)",$/gm)].map(
    (m) => m[1],
  );
  assert.ok(names.length >= 10, `expected the full lender list, parsed ${names.length}`);

  // The source of truth may of course hold the names.
  const EXEMPT = new Set(["src/lib/lenders.ts"]);

  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      const rel = relative(process.cwd(), full).split(sep).join("/");
      if (EXEMPT.has(rel)) continue;
      const text = readFileSync(full, "utf8");
      const found = names.filter((n) => text.includes(n));
      if (found.length > 0 && found.length < names.length) {
        offenders.push(`${rel} — names ${found.length} of ${names.length}: ${found.join(", ")}`);
      }
    }
  };
  walk(resolve(process.cwd(), "src"));

  assert.deepEqual(
    offenders,
    [],
    "name every lender or none of them — a subset reads as a shortlist, and the buyer's " +
      "authorization says the selection was not referred or suggested",
  );
});

// Champion's Topeka plant is 30 miles from the Auburn showroom (Kyle,
// 2026-09-16). The sweep that corrected "20 miles" matched the spelled-out
// word, so the homepage's "20mi / From the Factory" stat, its "20 Mile
// Delivery" badge and /about's "20 mi / From Our Lot" survived until
// 2026-09-29. Stat cards split the figure and its label across lines, so this
// looks at a three-line window. City-to-city distances are measured from the
// showroom ("Kendallville … about 20 miles west of our Auburn showroom") and
// are correct, so a line that names the showroom is exempt.
test("the factory is never said to be 20 miles away", () => {
  const TWENTY = /\b20[\s-]?(?:mi|mile|miles)\b/i;
  const PLANT = /\b(factory|plant|topeka|our lot|delivery)\b/i;
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      const lines = readFileSync(full, "utf8").split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (!TWENTY.test(lines[i]) || /\bshowroom\b/i.test(lines[i])) continue;
        const window = lines.slice(Math.max(0, i - 1), i + 3).join(" ");
        if (PLANT.test(window)) offenders.push(`${relative(process.cwd(), full)}:${i + 1}`);
      }
    }
  };
  walk(resolve(process.cwd(), "src"));
  assert.deepEqual(offenders, [], "the Topeka plant is 30 miles from the showroom");
});

// "The largest Champion plant in the country" was printed about the Topeka
// plant in eighteen places, with nothing to back it. Kyle had it removed on
// 2026-09-30. Statements about Champion the company ("one of the largest
// factory-built home producers in North America") are a different claim and
// are not matched: "factory-built" and "factory builders" describe the company.
test("no page calls the Topeka plant the largest", () => {
  const PLANT = String.raw`(?:plant|facilit(?:y|ies)|factory(?![- ](?:built|builders)))`;
  const CLAIM = new RegExp(String.raw`\blargest\b[^.\n]{0,40}\b${PLANT}|\b${PLANT}\b[^.\n]{0,40}\blargest\b`, "i");
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      for (const [i, line] of readFileSync(full, "utf8").split("\n").entries()) {
        if (CLAIM.test(line)) offenders.push(`${relative(process.cwd(), full)}:${i + 1}`);
      }
    }
  };
  walk(resolve(process.cwd(), "src"));
  assert.deepEqual(offenders, [], "the plant's size is not a claim we can back");
});

// /about ranked Champion "America's #2 manufactured home builder" with a
// "20% market share", with no source behind either figure. Kyle had both
// softened on 2026-09-30 to the wording /champion-homes already used ("one of
// the largest producers of factory-built housing in North America"). A rank or
// a share figure changes year to year and needs a citation; don't add one back
// without it.
test("no page ranks Champion or quotes its market share", () => {
  const CLAIM = /#\s?2\b[^\n]{0,40}\b(builder|manufacturer|producer)|\bsecond[- ]largest\b[^\n]{0,40}\b(builder|manufacturer|producer)|\bmarket share\b|\b\d+%\s+of all (?:factory-built|manufactured)/i;
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      const lines = readFileSync(full, "utf8").split("\n");
      for (let i = 0; i < lines.length; i++) {
        // Stat tiles put the figure and its label on neighbouring lines.
        if (CLAIM.test(lines.slice(i, i + 2).join(" "))) offenders.push(`${relative(process.cwd(), full)}:${i + 1}`);
      }
    }
  };
  walk(resolve(process.cwd(), "src"));
  assert.deepEqual(offenders, [], "Champion's rank and market share need a source");
});

// Kyle, 2026-10-13: "factory direct" is back, said honestly. Champion sells
// only to dealers; we are the dealer, we buy the home from Champion for the
// buyer, and it ships straight from the plant to their land
// (src/lib/factory-direct.ts). What stays false: that the BUYER buys from the
// factory, or that there is no dealer, dealer markup or middleman in the sale.
// Comment lines are skipped, so the rule can be explained in code.
test("factory-direct copy never says the buyer skips the dealer", () => {
  const CLAIM = new RegExp(
    [
      String.raw`\bno (?:dealer )?middle ?m[ae]n\b`,
      String.raw`\b(?:no|zero|without (?:a|the|any)) (?:dealer )?mark-?ups?\b`,
      String.raw`\b(?:skip|skips|skipping|cut|cuts|cutting) (?:out )?the (?:dealer|dealership|middle ?man)`,
      String.raw`\bwithout (?:a|the) dealer\b`,
      String.raw`\b(?:you|buyers?|customers?) (?:can )?(?:buy|purchase|order)s? (?:it |your home |homes |a home )?(?:direct(?:ly)? )?from (?:the )?(?:factory|manufacturer|plant|champion)\b`,
    ].join("|"),
    "i",
  );
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      for (const [i, line] of readFileSync(full, "utf8").split("\n").entries()) {
        if (/^\s*(\/\/|\*|\/\*)/.test(line)) continue;
        // Ava's instruction names the forbidden phrases in order to forbid them.
        if (/\bnever\b[^.]*"no dealer"/.test(line)) continue;
        if (CLAIM.test(line)) offenders.push(`${relative(process.cwd(), full)}:${i + 1}`);
      }
    }
  };
  walk(resolve(process.cwd(), "src"));
  assert.deepEqual(offenders, [], "we are the dealer: say we buy the home from Champion for the buyer");
});

// Prime is built at Champion's Decatur, IN plant; Aspire, Redman and Dutch in
// Topeka (Champion's own Box library files Prime under Decatur). The site said
// "every home comes from Champion's Topeka plant" in about twenty places and
// once put Prime in Topeka outright — fixed 2026-10-13 at Kyle's request. A
// line that puts Prime, or every/each/your home, in Topeka must also name Decatur.
test("Prime is never placed in Topeka, and 'every home' never comes from Topeka alone", () => {
  const CLAIM = /\bprime\b[^.]{0,80}\btopeka\b|\btopeka\b[^.]{0,80}\bprime\b|\b(?:every|each|your|our|all) (?:home|homes)\b[^.]{0,60}\btopeka\b|\bour topeka (?:factory|plant)\b/i;
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      if (!entry.name.endsWith(".ts") && !entry.name.endsWith(".tsx")) continue;
      for (const [i, line] of readFileSync(full, "utf8").split("\n").entries()) {
        if (/^\s*(\/\/|\*|\/\*)/.test(line) || /decatur/i.test(line)) continue;
        if (CLAIM.test(line)) offenders.push(`${relative(process.cwd(), full)}:${i + 1}`);
      }
    }
  };
  walk(resolve(process.cwd(), "src"));
  assert.deepEqual(offenders, [], "name Decatur for Prime, or say which series Topeka builds");
});

// 2026-10-29: the instant-quote intro in messages/*.json still said "No retail
// markup on site work" a month after Kyle had the claim removed from every
// page — the message bundles sit outside src/, so no scan above saw them. The
// translated UI strings are public copy like any other.
test("the translation bundles carry none of the banned claims", () => {
  const BANNED: Array<[RegExp, string]> = [
    [/no (retail |dealer(ship)? |hidden )?markup/i, "a 'no markup' claim"],
    [/sin recargo|sin margen/i, "a 'no markup' claim (Spanish)"],
    [/referral/i, "'referral' — it is a contractor list"],
    [/\b20[ -]?mi(les?)?\b/i, "the plant is 30 miles away"],
    [/largest[^.\n]{0,40}(plant|factory)/i, "'largest plant'"],
    [/financing partners|lending partners/i, "'partners'"],
  ];
  const offenders: string[] = [];
  for (const entry of readdirSync(resolve(process.cwd(), "messages"))) {
    if (!entry.endsWith(".json")) continue;
    const text = readFileSync(resolve(process.cwd(), "messages", entry), "utf8");
    for (const [re, why] of BANNED) if (re.test(text)) offenders.push(`messages/${entry} — ${why}`);
  }
  assert.deepEqual(offenders, []);
});
