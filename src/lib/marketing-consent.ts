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
  // Reviewed 2026-12-07 against: TCPA prior express written consent (seller
  // named, number provided, autodialer + prerecorded/artificial incl. AI voice
  // per the FCC's Feb 2024 ruling, not a condition of purchase); FCC
  // revocation rules (any reasonable means, the standard reply words);
  // Indiana's do-not-call "express request" exemption (IC 24-4.7-1-1) and
  // autodialer statute; CTIA/10DLC (program, frequency, rates, HELP/STOP,
  // terms + privacy links); CAN-SPAM (email unsubscribe). Not legal advice.
  "2026-12-07": {
    en: {
      label: "Yes, send me sale alerts, new floor plans and special offers.",
      detail:
        "By checking this box, I agree that Factory Direct Homes Center LLC, and those acting on its behalf, may send me marketing calls, text messages and emails at the phone number and email address I provided, including calls and texts made with an autodialer or with a prerecorded or artificial (including AI-generated) voice, even if my number is on a state or national Do Not Call list. I confirm I am the subscriber or regular user of that number. Consent is not a condition of any purchase; I can call (260) 308-1457 instead. Message frequency varies. Message and data rates may apply. I can withdraw consent at any time by replying STOP (or END, CANCEL, QUIT, REVOKE, OPT OUT or UNSUBSCRIBE), by using the unsubscribe link in any email, by calling (260) 308-1457, or by any other reasonable means. Reply HELP for help. See our Privacy Policy and Text Message Terms.",
    },
    es: {
      label: "Sí, envíenme alertas de ofertas, nuevos planos y promociones especiales.",
      detail:
        "Al marcar esta casilla, acepto que Factory Direct Homes Center LLC, y quienes actúen en su nombre, me envíen llamadas, mensajes de texto y correos electrónicos de mercadeo al número de teléfono y correo electrónico que proporcioné, incluidas llamadas y mensajes hechos con un sistema de marcación automática o con voz pregrabada o artificial (incluida la generada por inteligencia artificial), aunque mi número esté en una lista estatal o nacional de No Llamar. Confirmo que soy el titular o usuario habitual de ese número. El consentimiento no es condición de ninguna compra; puedo llamar al (260) 308-1457 en su lugar. La frecuencia de los mensajes varía. Pueden aplicarse tarifas de mensajes y datos. Puedo retirar mi consentimiento en cualquier momento respondiendo STOP (o END, CANCEL, QUIT, REVOKE, OPT OUT o UNSUBSCRIBE), usando el enlace para darse de baja en cualquier correo, llamando al (260) 308-1457 o por cualquier otro medio razonable. Responda HELP para obtener ayuda. Consulte nuestra Política de privacidad y los Términos de mensajes de texto.",
    },
  },
};

/** Words in the detail that the form renders as links, in the order they
 *  appear. The recorded text is the same with or without the links. */
const LINKS: Record<ConsentLang, { words: string; href: string }[]> = {
  en: [
    { words: "Privacy Policy", href: "/privacy" },
    { words: "Text Message Terms", href: "/privacy#text-messages" },
  ],
  es: [
    { words: "Política de privacidad", href: "/privacy" },
    { words: "Términos de mensajes de texto", href: "/privacy#text-messages" },
  ],
};

export type ConsentPart = { text: string; href?: string };

/** Text the form shows for the current version, as plain and linked parts
 *  that join back into exactly the recorded wording. */
export function consentWording(lang: ConsentLang = "en"): { label: string; parts: ConsentPart[] } {
  const w = WORDING[MARKETING_CONSENT_VERSION][lang] ?? WORDING[MARKETING_CONSENT_VERSION].en;
  const parts: ConsentPart[] = [];
  let rest = w.detail;
  for (const link of LINKS[lang] ?? LINKS.en) {
    const at = rest.lastIndexOf(link.words);
    if (at < 0) continue;
    parts.push({ text: rest.slice(0, at) }, { text: link.words, href: link.href });
    rest = rest.slice(at + link.words.length);
  }
  parts.push({ text: rest });
  return { label: w.label, parts: parts.filter((p) => p.text) };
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
      "MARKETING CONSENT: YES (calls, texts, email; autodialed and prerecorded/AI voice OK)",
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
