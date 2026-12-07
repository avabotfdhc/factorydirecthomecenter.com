-- =====================================================
-- Factory Direct Homes Center — marketing-consent records
-- Migration 20261207.
--
-- Apply to the WIRED project (mvetqzhjszlullttfkwa, "supabase-purple-queen").
-- Safe to apply before OR after the code ships: the site writes this table in
-- its own insert (src/lib/leads-store.ts#storeConsent), so until it exists the
-- consent insert fails and is logged while the lead itself still saves.
--
-- One row per website lead: whether the visitor ticked the optional marketing
-- box (yes / no / not-asked), the exact wording that form showed (resolved
-- server-side from src/lib/marketing-consent.ts by version), when, on which
-- form and page, and the IP and browser that submitted it. The same facts go
-- into the DealerTide lead note; this table is the durable copy to prove
-- consent later.
--
-- Service role only: RLS on with no policies, so neither the anon nor the
-- publishable key can read or write it. Rows are never updated by the site.
-- =====================================================

CREATE TABLE IF NOT EXISTS public.lead_consents (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    lead_id            UUID REFERENCES public.leads(id) ON DELETE SET NULL,
    consented_at       TIMESTAMPTZ NOT NULL,
    status             TEXT NOT NULL CHECK (status IN ('yes', 'no', 'not-asked')),
    marketing_consent  BOOLEAN NOT NULL,
    consent_version    TEXT,
    consent_language   TEXT,
    consent_text       TEXT,
    form_name          TEXT NOT NULL,
    page_url           TEXT,
    full_name          TEXT,
    phone              TEXT,
    email              TEXT,
    ip_address         TEXT,
    user_agent         TEXT,
    CONSTRAINT lead_consents_yes_has_text CHECK (status <> 'yes' OR consent_text IS NOT NULL),
    CONSTRAINT lead_consents_given_matches CHECK (marketing_consent = (status = 'yes'))
);

CREATE INDEX IF NOT EXISTS lead_consents_lead_id_idx ON public.lead_consents (lead_id);
CREATE INDEX IF NOT EXISTS lead_consents_phone_idx   ON public.lead_consents (phone);
CREATE INDEX IF NOT EXISTS lead_consents_email_idx   ON public.lead_consents (lower(email));

ALTER TABLE public.lead_consents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lead_consents FROM anon, authenticated;

COMMENT ON TABLE public.lead_consents IS
  'Marketing consent captured with each website lead (yes/no/not-asked, exact wording, time, form, page, IP, browser). Written by the site with the service role; see src/lib/marketing-consent.ts.';
