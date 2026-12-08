"use server";

import { cookies, headers } from "next/headers";
import { storeConsent, storeLead } from "@/lib/leads-store";
import { resolveMarketingConsent, type MarketingConsentPayload } from "@/lib/marketing-consent";
import { ATTRIBUTION_COOKIE, type Attribution, decodeAttribution } from "@/lib/attribution";
import { SITE_URL } from "@/lib/business";
import { internalLeadHeaders, rateLimit, requestIp } from "@/lib/request-guard";

// Hosts this action may post its fan-out to. Anything else (a forged Host or
// X-Forwarded-Host) falls back to the production origin, so a request can
// never point the server's own fetch at someone else's server.
function leadsApiOrigin(h: Headers): string {
  const host = (h.get("x-forwarded-host") || h.get("host") || "").toLowerCase();
  if (host.startsWith("localhost:") || host === "localhost") return `http://${host}`;
  if (
    host === "factorydirecthomescenter.com" ||
    host === "www.factorydirecthomescenter.com" ||
    /^factorydirecthomescenter[a-z0-9-]*\.vercel\.app$/.test(host)
  ) {
    return `https://${host}`;
  }
  return SITE_URL;
}

// Per-IP ceiling on the instant quote and Ava's lead tools (security fixes,
// 2026-11-26): neither carries the honeypot or Turnstile, so this is their
// bot guard. A buyer asks for two or three quotes at most.
const QUOTE_LIMIT = 6;
const QUOTE_WINDOW_MS = 10 * 60 * 1000;

// Lead intake for the instant-quote modal (PriceQuoteModal) and the mobile
// action bar.
//
// Two destinations, run together so neither can lose a lead:
//   1. Supabase `public.leads` (the owned CMS) — when the Supabase env vars
//      are set. Server-side we prefer the service-role key; otherwise the
//      publishable key works through the anon INSERT policy.
//   2. The existing /api/leads fan-out (email, Google Sheets, legacy CMS,
//      DealerTide), so the lead shows up everywhere it always has.
// Success means at least one destination accepted it.

export interface LeadSubmission {
  name: string;
  /** Phone number (required). */
  contact: string;
  /** Email address (optional). */
  email?: string;
  county: string;
  timeframe: string;
  modelName: string;
  series?: string;
  sourcePage?: string;
  /** Lead source label for email/CRM ("Instant Quote", "Ava Chat — Showroom Visit"). */
  source?: string;
  /** Free-text note for the team (preferred visit time, must-haves, land status). */
  message?: string;
  /** The form's optional marketing-consent box (src/lib/marketing-consent.ts).
   *  Absent for Ava's chat tools, which show no box: filed as "not-asked". */
  marketingConsent?: MarketingConsentPayload;
}

export interface LeadResult {
  success: boolean;
  leadId?: string;
  error?: string;
}

const clean = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);

// One insert implementation for every form on the site (lib/leads-store.ts),
// so the instant-quote modal and /api/leads write identical rows.
function insertSupabaseLead(lead: LeadSubmission, attribution: Attribution | null): Promise<string | null> {
  return storeLead({
    attribution,
    fullName: lead.name,
    contactInfo: [clean(lead.contact, 60), clean(lead.email, 120)].filter(Boolean).join(" · "),
    targetCounty: lead.county,
    timeline: lead.timeframe,
    modelInterest: lead.modelName,
    seriesInterest: lead.series,
    sourcePage: lead.sourcePage || "/",
  });
}

// The quote modal asks for a phone number and an optional email, so pass
// exactly what the visitor gave. /api/leads accepts phone-only; it used to
// require an email, which forced a placeholder that DealerTide then deduped
// every phone-only lead against.
async function fanOutToLeadsApi(lead: LeadSubmission, attributionCookie: string | null): Promise<void> {
  const h = await headers();
  const origin = leadsApiOrigin(h);
  const [firstName, ...rest] = clean(lead.name, 120).split(/\s+/);
  const phone = clean(lead.contact, 60);
  const email = clean(lead.email, 120);
  const res = await fetch(`${origin}/api/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Proves the call comes from this app, so /api/leads honours skipStore
      // and does not count it against the visitor-facing rate limit.
      ...internalLeadHeaders(),
      // Forward ONLY the attribution cookie, so the lead email and the
      // DealerTide note name the campaign too. Forwarding the visitor's whole
      // Cookie header would hand an admin session to an internal fetch for no
      // reason.
      ...(attributionCookie ? { cookie: `${ATTRIBUTION_COOKIE}=${attributionCookie}` } : {}),
    },
    cache: "no-store",
    body: JSON.stringify({
      firstName: firstName || "Website",
      lastName: rest.join(" ") || "—",
      ...(email ? { email } : {}),
      phone,
      // This action already stored the lead in Supabase (insertSupabaseLead);
      // tell the route not to write a second row.
      skipStore: true,
      interest: clean(lead.modelName, 160),
      deliveryState: clean(lead.county, 120),
      timeframe: clean(lead.timeframe, 60),
      message:
        clean(lead.message, 600) ||
        `Instant price quote request for ${clean(lead.modelName, 160)} (${clean(lead.series, 60) || "Champion"}). Delivery: ${clean(lead.county, 120)}.`,
      source: clean(lead.source, 80) || "Instant Quote",
      pageUrl: clean(lead.sourcePage, 300),
      // Resolved again by the route for the DealerTide note; the route files
      // no consent row for skipStore leads — submitLead does, below.
      ...(lead.marketingConsent ? { marketingConsent: lead.marketingConsent } : {}),
    }),
  });
  if (!res.ok) throw new Error(`/api/leads HTTP ${res.status}`);
}

export async function submitLead(payload: LeadSubmission): Promise<LeadResult> {
  const lead: LeadSubmission = {
    name: clean(payload?.name, 120),
    contact: clean(payload?.contact, 60),
    email: clean(payload?.email, 120),
    county: clean(payload?.county, 120),
    timeframe: clean(payload?.timeframe, 60) || "Just researching",
    modelName: clean(payload?.modelName, 160) || "Direct Inquiry",
    series: clean(payload?.series, 60) || "Champion",
    sourcePage: clean(payload?.sourcePage, 300),
    source: clean(payload?.source, 80),
    message: clean(payload?.message, 600),
    marketingConsent: payload?.marketingConsent,
  };
  if (!lead.name || lead.contact.replace(/\D/g, "").length < 10 || !lead.county) {
    return { success: false, error: "Name, a phone number and county are required" };
  }

  const ip = requestIp(await headers());
  if (ip !== "unknown") {
    const limit = rateLimit("quote", ip, QUOTE_LIMIT, QUOTE_WINDOW_MS);
    if (!limit.allowed) {
      console.warn("[leads] Instant quote rate limited one client");
      return { success: false, error: "Too many requests. Please call (260) 308-1457." };
    }
  }

  // Where the visitor came from, from the first-party cookie
  // (src/lib/attribution.ts). Absent when they opted out of tracking.
  const attributionCookie = (await cookies()).get(ATTRIBUTION_COOKIE)?.value ?? null;
  const attribution = decodeAttribution(attributionCookie);

  const [db, api] = await Promise.allSettled([
    insertSupabaseLead(lead, attribution),
    fanOutToLeadsApi(lead, attributionCookie),
  ]);
  if (db.status === "rejected") console.error("[leads] Supabase insert failed:", db.reason);

  // The consent record for this lead, with the visitor's own IP and browser
  // (the /api/leads fan-out above is a server-to-server call, so the route
  // cannot see them for this path and leaves this row to us).
  try {
    const h = await headers();
    await storeConsent({
      leadId: db.status === "fulfilled" ? db.value : null,
      consent: resolveMarketingConsent(lead.marketingConsent, {
        form: lead.source || "Instant Quote",
        pageUrl: lead.sourcePage || "",
      }),
      fullName: lead.name,
      phone: lead.contact,
      email: lead.email || "",
      ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
      userAgent: h.get("user-agent"),
    });
  } catch (err) {
    console.error("[leads] Consent record failed:", err instanceof Error ? err.message : err);
  }
  if (api.status === "rejected") console.error("[leads] /api/leads fan-out failed:", api.reason);

  const leadId = db.status === "fulfilled" ? db.value : null;
  const ok = db.status === "fulfilled" && (leadId !== null || api.status === "fulfilled");
  if (ok || api.status === "fulfilled") {
    return { success: true, ...(leadId ? { leadId } : {}) };
  }
  return { success: false, error: "Could not save your request. Please call (260) 308-1457." };
}
