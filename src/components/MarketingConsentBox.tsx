import Link from "next/link";
import { MARKETING_CONSENT_FIELD, consentWording, type ConsentLang } from "@/lib/marketing-consent";

// The optional marketing-consent checkbox shown on every lead form
// (src/lib/marketing-consent.ts). Uncontrolled and never pre-ticked: the form
// reads it at submit with marketingConsentFromForm(form). Never `required` —
// a visitor can always submit without it. Plain markup, no client JS of its
// own, so it adds nothing to a page's bundle.

export default function MarketingConsentBox({
  lang = "en",
  tone = "light",
  compact = false,
  className = "",
}: {
  lang?: ConsentLang;
  /** "dark" for forms sitting on a dark background. */
  tone?: "light" | "dark";
  /** Smaller print for tight spaces (pop-ups). */
  compact?: boolean;
  className?: string;
}) {
  const w = consentWording(lang);
  const main = tone === "dark" ? "text-white" : "text-[var(--color-charcoal)]";
  const fine = tone === "dark" ? "text-white/75" : "text-[var(--color-gray)]";
  return (
    <label className={`flex items-start gap-2.5 cursor-pointer text-left ${className}`}>
      <input
        type="checkbox"
        name={MARKETING_CONSENT_FIELD}
        value="yes"
        defaultChecked={false}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-teal)]"
      />
      <span className={compact ? "text-[11px] leading-snug" : "text-xs leading-relaxed"}>
        <span className={`block font-semibold ${main}`}>{w.label}</span>
        <span className={fine}>
          {w.parts.map((p, i) =>
            p.href ? (
              <Link key={i} href={p.href} className="underline hover:text-[var(--color-teal)]">
                {p.text}
              </Link>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
        </span>
      </span>
    </label>
  );
}
