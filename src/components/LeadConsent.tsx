import Link from "next/link";

// Reinstated lead-form disclaimers, shared across every form so the language
// stays consistent:
//   • LeadConsent  — permission to answer THIS request (call, text, email).
//                    Marketing is a separate, optional box: MarketingConsentBox
//                    (src/lib/marketing-consent.ts). Keep the two apart — this
//                    notice must not grow back into marketing consent, or the
//                    box stops meaning anything.
//   • LeadUrgency  — the promptness call-to-action.

export function LeadConsent({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-[var(--color-gray)] ${className}`}>
      By submitting this form, you agree that Factory Direct Homes Center LLC may
      call, text and email you at the number and address you provide about this
      request, including by automated technology. Message and data rates may
      apply. You can opt out at any time by replying STOP, by calling (260)
      308-1457, or by telling us any other reasonable way. We never sell your
      information. See our{" "}
      <Link href="/privacy" className="underline hover:text-[var(--color-teal)]">
        Privacy Policy
      </Link>
      .
    </p>
  );
}

export function LeadUrgency({ className = "" }: { className?: string }) {
  return (
    <p
      className={`flex items-start gap-2 text-sm font-medium text-[var(--color-charcoal)] ${className}`}
    >
      <span aria-hidden="true" className="mt-0.5 text-[var(--color-lime-dark)]">⚡</span>
      <span>
        We respond within one business day. Reach out now — the sooner we hear
        from you, the sooner we can lock in current pricing and your delivery
        timeline.
      </span>
    </p>
  );
}
