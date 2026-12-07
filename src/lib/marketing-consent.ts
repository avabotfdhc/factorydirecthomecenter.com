// Marketing consent: the optional, never-pre-ticked box on every lead form,
// and the record of it that goes to DealerTide and Supabase with the lead.
//
// Two different permissions, kept apart on purpose:
//   • Answering the request someone just made (a quote, a visit, a brochure)
//     is covered by the short notice under each submit button (LeadConsent).
//   • Marketing — sale alerts, new floor plans, offers, nurture texts — needs
//     this box. It is separate, unchecked by default and never required to
//     submit, which is what "consent is not a condition of purchase" means.
//
// The wording is versioned. A browser sends only `{ given, version, lang }`;
// the server looks the text up here by version, so what is filed with the
// lead is the exact wording that version of the form showed, and a scripted
// POST cannot file wording of its own. CHANGE THE WORDING ONLY BY ADDING A
// NEW VERSION: old leads must keep resolving to the text they were shown.

export const MARKETING_CONSENT_VERSION = "2026-12-07";

export type ConsentLang = "en" | "es";

interface ConsentWording {
  /** Bold first line next to the box. */
  label: string;
  /** The rest of the disclosure, ending in the privacy-policy sentence
   *  (the form renders that sentence's last words as the link). */
  detail: string;
}

const WORDING: Record<string, Record<ConsentLang, ConsentWording>> = {
  "2026-12-07": {
    en: {
      label: "Yes, send me sale alerts, new floor plans and special offers.",
      detail:
        "I agree that Factory Direct Homes Center may send me marketing calls, texts and emails at the phone number and email I provided, including calls and texts made with an autodialer or a prerecorded or artificial voice. Consent is not a condition of any purchase. Message frequency varies. Message and data rates may apply. Reply STOP to stop texts or HELP for help, and use the unsubscribe link in any email. See our Privacy Policy.",
    },
    es: {
      label: "Sí, envíenme alertas de ofertas, nuevos planos y promociones especiales.",
      detail:
        "Acepto que Factory Direct Homes Center me envíe llamadas, mensajes de texto y correos electrónicos de mercadeo al teléfono y correo que proporcioné, incluidas llamadas y mensajes hechos con un sistema de marcación automática o con voz pregrabada o artificial. El consentimiento no es condición de ninguna compra. La frecuencia de los mensajes varía. Pueden aplicarse tarifas de mensajes y datos. Responda STOP para dejar de recibir mensajes de texto o HELP para obtener ayuda, y use el enlace para darse de baja en cualquier correo. Consulte nuestra Política de privacidad.",
    },
  },
};

/** Text the form shows for the current version, split so the last words of
 *  the privacy sentence can be a link without changing the recorded text. */
export function consentWording(lang: ConsentLang = "en") {
  const w = WORDING[MARKETING_CONSENT_VERSION][lang] ?? WORDING[MARKETING_CONSENT_VERSION].en;
  const linkWords = lang === "es" ? "Política de privacidad" : "Privacy Policy";
  const cut = w.detail.lastIndexOf(linkWords);
  return {
    label: w.label,
    before: cut >= 0 ? w.detail.slice(0, cut) : `${w.detail} `,
    linkWords,
    after: cut >= 0 ? w.detail.slice(cut + linkWords.length) : "",
  };
}

/** The full sentence-for-sentence text of a version, as filed. */
export function consentFullText(version: string, lang: ConsentLang): string | null {
  const w = WORDING[version]?.[lang];
  return w ? `${w.label} ${w.detail}` : null;
}

/** What a form posts to /api/leads (or passes to the submitLead action). */
export interface MarketingConsentPayload {
  given: boolean;
  version: string;
  lang: ConsentLang;
}

/** Build the payload from the form's checkbox. Finds the box by name inside
 *  `root` (the <form>, or the wrapper of a form-less multi-step widget), so a
 *  form only has to render <MarketingConsentBox /> inside it. Call it before
 *  any await: React clears `event.currentTarget` once the handler yields. */
export function marketingConsentFromForm(
  root: ParentNode | null | undefined,
  lang: ConsentLang = "en",
): MarketingConsentPayload {
  const el = root?.querySelector(`input[name="${MARKETING_CONSENT_FIELD}"]`);
  const given = el instanceof HTMLInputElement ? el.checked : false;
  return { given, version: MARKETING_CONSENT_VERSION, lang };
}

export const MARKETING_CONSENT_FIELD = "marketingConsent";

/** "yes" = box ticked; "no" = box shown and left unticked; "not-asked" = the
 *  lead came from somewhere with no box (Ava's chat tools, an older cached
 *  page, an internal caller). Only "yes" permits marketing. */
export type ConsentStatus = "yes" | "no" | "not-asked";

export interface ConsentRecord {
  status: ConsentStatus;
  /** True only for "yes". */
  given: boolean;
  version: string | null;
  lang: ConsentLang | null;
  /** Exact wording shown, resolved server-side; null when nothing was shown
   *  or the version is unknown. */
  text: string | null;
  /** ISO time the server received the submission. */
  at: string;
  form: string;
  pageUrl: string;
}

/**
 * Turn whatever arrived in the request body into a record. Never trusts text
 * from the client. A tick with a version this build does not know is filed as
 * "not-asked" — we cannot prove what the visitor saw, so it permits nothing.
 */
export function resolveMarketingConsent(
  raw: unknown,
  ctx: { form: string; pageUrl: string; at?: Date },
): ConsentRecord {
  const at = (ctx.at ?? new Date()).toISOString();
  const base = { at, form: ctx.form, pageUrl: ctx.pageUrl };
  if (!raw || typeof raw !== "object") {
    return { ...base, status: "not-asked", given: false, version: null, lang: null, text: null };
  }
  const r = raw as Record<string, unknown>;
  const version = typeof r.version === "string" ? r.version.slice(0, 20) : "";
  const lang: ConsentLang = r.lang === "es" ? "es" : "en";
  const text = consentFullText(version, lang);
  if (!text) {
    return { ...base, status: "not-asked", given: false, version: version || null, lang, text: null };
  }
  const given = r.given === true;
  return { ...base, status: given ? "yes" : "no", given, version, lang, text };
}

/** Lines for the DealerTide lead note. First line is the one a salesperson
 *  scans for; the wording itself is filed only when consent was given. */
export function consentNoteLines(c: ConsentRecord): string[] {
  const where = `${c.at} · ${c.form}${c.pageUrl ? ` · ${c.pageUrl}` : ""}`;
  if (c.status === "yes") {
    return [
      "MARKETING CONSENT: YES (calls, texts incl. autodialed, email)",
      `Consent given: ${where} · wording v${c.version} (${c.lang})`,
      `Consent wording: "${c.text}"`,
    ];
  }
  if (c.status === "no") {
    return [
      "MARKETING CONSENT: NO (box left unchecked) - contact only about this request",
      `Consent asked: ${where} · wording v${c.version} (${c.lang})`,
    ];
  }
  return [
    "MARKETING CONSENT: NOT ASKED - contact only about this request",
    `Lead received: ${where}`,
  ];
}
