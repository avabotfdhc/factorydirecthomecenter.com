import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { allowLeadSubmission, allowPublicLeadSubmission } from "../src/lib/lead-rate-limit";

// Exercise the actual source with isolated framework/service mocks. No credentials,
// HTTP self-requests, database writes, uploads, emails or texts are used.
function load<T>(file: string, mocks: Record<string, unknown>, globals: Record<string, unknown> = {}): T {
  const source = readFileSync(resolve(import.meta.dirname, "..", file), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(js, {
    exports, require: (id: string) => {
      assert.ok(id in mocks, `Unexpected dependency: ${id}`);
      return mocks[id];
    },
    Request, Response, Headers, FormData, File, Buffer, URL, URLSearchParams, AbortSignal,
    process: { env: {} }, console: { log() {}, warn() {}, error() {} },
    ...globals,
  }, { filename: file });
  return exports as T;
}

type Auth = typeof import("../src/lib/admin-auth");
function authMock(token: string | null, fetch: typeof globalThis.fetch) {
  return load<Auth>("src/lib/admin-auth.ts", {
    "next/headers": { cookies: async () => ({ get: () => token ? { value: token } : undefined }) },
  }, { fetch });
}

test("admin guard rejects missing, invalid, non-admin and unverifiable sessions", async () => {
  const noFetch = async () => { throw new Error("must not fetch"); };
  await assert.rejects(authMock(null, noFetch).requireAdmin(), /Unauthorized/);
  for (const status of [401, 403, 500, 503]) {
    await assert.rejects(authMock("untrusted-token", async () => new Response("{}", { status })).requireAdmin(), /Unauthorized/);
  }
  await assert.rejects(authMock("untrusted-token", async () => { throw new Error("timeout"); }).requireAdmin(), /Unauthorized/);
  await assert.rejects(authMock("non-admin-token", async () => Response.json({ app_metadata: { role: "user" } })).requireAdmin(), /Unauthorized/);
  await authMock("verified-token", async () => Response.json({ app_metadata: { role: "admin" } })).requireAdmin();
});

test("all six admin actions reject before privileged operations; verified admin still works", async () => {
  let allowed = false;
  let operations = 0;
  const mocks = {
    "@/lib/admin-auth": { requireAdmin: async () => { if (!allowed) throw new Error("Unauthorized"); } },
    "next/cache": { revalidatePath() {} },
    "next/navigation": { redirect: () => { throw new Error("REDIRECT"); } },
    "@/lib/supabase-admin": {
      deleteFloorPlan: async () => { operations++; },
      createSignedUploadUrl: async () => { operations++; return "mock-upload-url"; },
    },
  };
  const actions = load<typeof import("../src/app/admin/(protected)/floor-plans/actions")>("src/app/admin/(protected)/floor-plans/actions.ts", mocks);
  const imports = load<typeof import("../src/app/admin/(protected)/floor-plans/import/actions")>("src/app/admin/(protected)/floor-plans/import/actions.ts", mocks);
  const fd = new FormData(); fd.set("id", "mock-plan");
  for (const action of Object.values(actions)) await assert.rejects(action(fd), /Unauthorized/);
  await assert.rejects(imports.prepareImport([]), /Unauthorized/);
  await assert.rejects(imports.finalizeImport([]), /Unauthorized/);
  assert.equal(operations, 0);
  allowed = true;
  await assert.rejects(actions.deletePlan(fd), /REDIRECT/);
  await imports.prepareImport([{ name: "mock.pdf", path: "mock/file.pdf", role: "brochure" }]);
  assert.equal(operations, 2);
});

test("protected layout does not return private children during an auth outage", async () => {
  const auth = authMock("invalid-cookie", async () => new Response("{}", { status: 503 }));
  const layout = load<typeof import("../src/app/admin/(protected)/layout")>("src/app/admin/(protected)/layout.tsx", {
    "react/jsx-runtime": { jsx: () => { throw new Error("Must not render"); }, jsxs: () => { throw new Error("Must not render"); } },
    "next/link": {}, "./LogoutButton": {}, "@/lib/admin-auth": auth,
    "next/navigation": { redirect: () => { throw new Error("REDIRECT"); } },
  });
  await assert.rejects(layout.default({ children: "private-data" }), /REDIRECT/);
});

test("privileged reads require authorization independently of layout rendering", async () => {
  let networkCalls = 0;
  const mocks = { "@/lib/admin-auth": { requireAdmin: async () => { throw new Error("Unauthorized"); } } };
  const globals = {
    process: { env: { NEXT_PUBLIC_SUPABASE_URL: "https://db.example.test", SUPABASE_SERVICE_ROLE_KEY: "mock-key" } },
    fetch: async () => { networkCalls++; return Response.json([]); },
  };
  const data = load<typeof import("../src/lib/admin-data")>("src/lib/admin-data.ts", mocks, globals);
  await assert.rejects(data.fetchLeads(), /Unauthorized/);
  const catalogue = load<typeof import("../src/lib/supabase-admin")>("src/lib/supabase-admin.ts", mocks, globals);
  await assert.rejects(catalogue.listFloorPlans(), /Unauthorized/);
  await assert.rejects(catalogue.createSignedUploadUrl("mock/file.pdf"), /Unauthorized/);
  await assert.rejects(catalogue.uploadObject("mock/file.pdf", new Uint8Array(), "application/pdf"), /Unauthorized/);
  assert.equal(networkCalls, 0);
});

test("quote action is limited before any storage, consent or notification side effects", async () => {
  let sideEffects = 0;
  let allowed = false;
  let body: Record<string, unknown> | undefined;
  let internalOptions: unknown;
  const action = load<typeof import("../src/app/actions/leads")>("src/app/actions/leads.ts", {
    "next/headers": { headers: async () => new Headers({ host: "attacker.example", cookie: "fdhc_admin=private" }), cookies: async () => ({ get: () => undefined }) },
    "@/lib/lead-rate-limit": { allowLeadSubmission: () => allowed },
    "@/lib/business": { SITE_URL: "https://example.test" },
    "@/lib/lead-intake": { receiveLead: async (request: Request, options: unknown) => {
      sideEffects++; body = await request.json(); internalOptions = options;
      assert.equal(request.headers.get("cookie"), null, "admin cookies are not forwarded");
      assert.equal(new URL(request.url).origin, "https://example.test");
      return Response.json({ success: true });
    } },
    "@/lib/leads-store": { storeLead: async () => { sideEffects++; return "mock-lead"; }, storeConsent: async () => { sideEffects++; } },
    "@/lib/marketing-consent": { resolveMarketingConsent: (value: unknown) => value },
    "@/lib/attribution": { ATTRIBUTION_COOKIE: "attr", decodeAttribution: () => null },
  });
  const payload = { name: "Mock Buyer", contact: "2025550100", county: "Test", timeframe: "Soon", modelName: "Mock", marketingConsent: { given: false, version: "mock", lang: "en" as const } };
  assert.equal((await action.submitLead(payload)).success, false);
  assert.equal(sideEffects, 0);
  allowed = true;
  assert.equal((await action.submitLead(payload)).success, true);
  assert.equal(sideEffects, 3);
  assert.equal(JSON.stringify(internalOptions), JSON.stringify({ internal: true, skipStore: true }));
  assert.deepEqual(body?.marketingConsent, payload.marketingConsent);
});

test("quote limiter denies the seventh request and resets after its window", () => {
  const headers = new Headers({ "x-forwarded-for": "192.0.2.1" });
  for (let i = 0; i < 6; i++) assert.equal(allowLeadSubmission(headers, 1000), true);
  assert.equal(allowLeadSubmission(headers, 1000), false);
  assert.equal(allowLeadSubmission(new Headers({ "x-forwarded-for": "192.0.2.2" }), 1000), true);
  assert.equal(allowLeadSubmission(headers, 601000), true);
});

test("public intake cannot forge skip-store/internal options; trusted server intake keeps single storage", async () => {
  let stores = 0, checks = 0, consents = 0, crm = 0;
  const intake = load<typeof import("../src/lib/lead-intake")>("src/lib/lead-intake.ts", {
    "next/server": { NextResponse: { json: Response.json } },
    "@/lib/dealertide": { NO_EMAIL_PLACEHOLDER: "placeholder@example.test", pushLeadToDealertide: async () => { crm++; return { ok: true }; } },
    "@/lib/leads-store": { leadsStoreConfigured: () => true, storeLead: async () => { stores++; return "mock-lead"; }, storeConsent: async () => { consents++; } },
    "@/lib/marketing-consent": { resolveMarketingConsent: () => ({ status: "not-asked" }), consentNoteLines: () => [] },
    "@/lib/anti-spam": { spamVerdict: () => null },
    "@/lib/attribution": { readAttributionCookie: () => null, attributionSummaryLines: () => [] },
    "@/lib/turnstile": { verifyTurnstile: async () => { checks++; return { ok: true, reason: "verified" }; } },
    "@/lib/design-summary": { decodeDesign: () => null },
    "@/lib/design-summary-send": { sendDesignCopy: async () => { throw new Error("Unexpected copy"); } },
  });
  const route = load<typeof import("../src/app/api/leads/route")>("src/app/api/leads/route.ts", { "@/lib/lead-intake": intake, "@/lib/lead-rate-limit": { allowPublicLeadSubmission: () => true } });
  const request = () => new Request("https://example.test/api/leads", {
    method: "POST", headers: { "x-fdhc-internal-lead": "forged", "content-type": "application/json" },
    body: JSON.stringify({ firstName: "Mock", lastName: "Buyer", phone: "2025550100", internal: true, skipStore: true }),
  });
  assert.equal((await route.POST(request())).status, 200);
  assert.deepEqual([stores, checks, consents, crm], [1, 1, 1, 1]);
  assert.equal((await intake.receiveLead(request(), { internal: true, skipStore: true })).status, 200);
  assert.deepEqual([stores, checks, consents, crm], [1, 1, 1, 2]);
});

test("public lead limit is independent of quote limit and returns 429 before intake", async () => {
  const headers = new Headers({ "x-forwarded-for": "192.0.2.10" });
  for (let i = 0; i < 10; i++) assert.equal(allowPublicLeadSubmission(headers, 1000), true);
  assert.equal(allowPublicLeadSubmission(headers, 1000), false);
  assert.equal(allowLeadSubmission(headers, 1000), true);
  const route = load<typeof import("../src/app/api/leads/route")>("src/app/api/leads/route.ts", {
    "@/lib/lead-intake": { receiveLead: () => { throw new Error("Must not process lead"); } },
    "@/lib/lead-rate-limit": { allowPublicLeadSubmission: () => false },
  });
  const response = await route.POST(new Request("https://example.test/api/leads", { method: "POST" }));
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "600");
});
