import Link from "next/link";
import { BUSINESS, dialable } from "@/lib/business";
import { GetPricingButton } from "@/app/HomeSectionIslands";
import {
  saleAmount,
  saleDeadlineLabel,
  saleScope,
  SALE_SUBJECT_TO,
  type SaleStatus,
} from "@/lib/sale";

// The Christmas look for a sale phase that sets `theme: "christmas"` in
// src/lib/sale.ts (Kyle, 2026-12-02: make the December campaign Christmas
// themed on the site, and more prominent; then: add Christmas trees and
// garland, "fun and almost cartoon like", and put the sale information on the
// main page instead of a click away). Everything here is driven by the running
// phase, so it disappears on its own when that phase ends.
//
// No animation (nothing to switch off for reduced motion), no image request
// (the garland is an inline SVG background and the trees are inline SVG), and
// no plan renderings, so the specs disclaimer rule does not apply to it. The
// drawings are our own: a generic tree and garland, no known character.
//
// Colours (Kyle, 2026-12-03): white and green, with red only on the bows and
// ornaments. "Red means stop and green means go."

const GARLAND =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='52' viewBox='0 0 160 52'><path d='M-80 12 Q0 56 80 12 Q160 56 240 12' fill='none' stroke='#052e16' stroke-width='19' stroke-linecap='round'/>" +
      "<path d='M-80 12 Q0 56 80 12 Q160 56 240 12' fill='none' stroke='#15803d' stroke-width='14' stroke-linecap='round'/>" +
      "<path d='M-80 12 Q0 56 80 12 Q160 56 240 12' fill='none' stroke='#4ade80' stroke-width='5' stroke-linecap='round' stroke-dasharray='2 11'/>" +
      "<circle cx='8' cy='33' r='5.5' fill='#fde047' stroke='#052e16' stroke-width='1.5'/>" +
      "<circle cx='40' cy='27' r='5.5' fill='#ef4444' stroke='#052e16' stroke-width='1.5'/>" +
      "<circle cx='120' cy='27' r='5.5' fill='#60a5fa' stroke='#052e16' stroke-width='1.5'/>" +
      "<circle cx='152' cy='33' r='5.5' fill='#ffffff' stroke='#052e16' stroke-width='1.5'/>" +
      "<path d='M80 13 L62 3 Q58 13 62 23 Z M80 13 L98 3 Q102 13 98 23 Z' fill='#ef4444' stroke='#052e16' stroke-width='2' stroke-linejoin='round'/>" +
      "<path d='M77 16 L71 32 L79 28 Z M83 16 L89 32 L81 28 Z' fill='#dc2626' stroke='#052e16' stroke-width='2' stroke-linejoin='round'/>" +
      "<circle cx='80' cy='13' r='5' fill='#fca5a5' stroke='#052e16' stroke-width='2'/>" +
      "</svg>",
  );

/** A cartoon evergreen garland with bows and ornaments. Decorative only. */
export function HolidayGarland({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-[52px] w-full bg-white ${className}`}
      style={{
        backgroundImage: `url("${GARLAND}")`,
        backgroundRepeat: "repeat-x",
        backgroundPosition: "center top",
      }}
    />
  );
}

/** A smiling cartoon Christmas tree with a star, ornaments and two gifts. Decorative only. */
export function CartoonTree({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 150"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <ellipse cx="60" cy="141" rx="50" ry="8" fill="#ffffff"/>
      <rect x="52" y="118" width="16" height="22" rx="3" fill="#b45309" stroke="#052e16" strokeWidth="3"/>
      <path d="M60 60 L106 116 Q94.5 126 83 116 Q71.5 126 60 116 Q48.5 126 37 116 Q25.5 126 14 116 Z" fill="#15803d" stroke="#052e16" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M60 36 L96 86 Q87 95 78 86 Q69 95 60 86 Q51 95 42 86 Q33 95 24 86 Z" fill="#16a34a" stroke="#052e16" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M60 14 L86 56 Q77.3 64 68.7 56 Q60 64 51.3 56 Q42.7 64 34 56 Z" fill="#22c55e" stroke="#052e16" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M43 44 Q60 54 78 42" fill="none" stroke="#fde047" strokeWidth="3" strokeLinecap="round"/>
      <path d="M30 100 Q60 116 92 98" fill="none" stroke="#fde047" strokeWidth="3" strokeLinecap="round"/>
      <circle cx="50" cy="48" r="4.5" fill="#ef4444" stroke="#052e16" strokeWidth="1.5"/>
      <circle cx="71" cy="47" r="4.5" fill="#60a5fa" stroke="#052e16" strokeWidth="1.5"/>
      <circle cx="38" cy="104" r="5" fill="#60a5fa" stroke="#052e16" strokeWidth="1.5"/>
      <circle cx="60" cy="109" r="5" fill="#ef4444" stroke="#052e16" strokeWidth="1.5"/>
      <circle cx="83" cy="103" r="5" fill="#ffffff" stroke="#052e16" strokeWidth="1.5"/>
      <circle cx="31" cy="82" r="4" fill="#fde047" stroke="#052e16" strokeWidth="1.5"/>
      <circle cx="89" cy="82" r="4" fill="#ef4444" stroke="#052e16" strokeWidth="1.5"/>
      <circle cx="44" cy="78" r="4" fill="#f9a8d4" opacity="0.85"/>
      <circle cx="76" cy="78" r="4" fill="#f9a8d4" opacity="0.85"/>
      <circle cx="52" cy="71" r="3.4" fill="#052e16"/>
      <circle cx="68" cy="71" r="3.4" fill="#052e16"/>
      <circle cx="53.2" cy="69.8" r="1.1" fill="#ffffff"/>
      <circle cx="69.2" cy="69.8" r="1.1" fill="#ffffff"/>
      <path d="M53 77 Q60 84 67 77" fill="none" stroke="#052e16" strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M60 1 L63.5 9.2 L72.4 10 L65.6 15.8 L67.6 24.5 L60 19.9 L52.4 24.5 L54.4 15.8 L47.6 10 L56.5 9.2 Z" fill="#fde047" stroke="#92400e" strokeWidth="2" strokeLinejoin="round"/>
      <rect x="16" y="124" width="20" height="17" rx="2" fill="#fbbf24" stroke="#052e16" strokeWidth="2.5"/>
      <path d="M26 124v17M16 131h20" stroke="#dc2626" strokeWidth="3"/>
      <rect x="84" y="127" width="18" height="14" rx="2" fill="#60a5fa" stroke="#052e16" strokeWidth="2.5"/>
      <path d="M93 127v14M84 133h18" stroke="#ffffff" strokeWidth="3"/>
    </svg>
  );
}

/**
 * The homepage's Christmas sale headline: the offer, what it covers, its dates
 * and the short qualifier. It is the first thing on the page, and it is kept
 * short on purpose so the sale's floor plan cards (SaleSpotlight) start above
 * the fold right under it (Kyle, 2026-12-05). The steps and buttons that used
 * to sit here are HolidaySaleSteps, rendered after the cards.
 */
export function HolidaySaleHeadline({ sale }: { sale: SaleStatus }) {
  return (
    <section aria-label="Christmas sales event" className="relative overflow-hidden bg-white text-[#14532d]">
      <HolidayGarland />
      <CartoonTree className="hidden lg:block absolute left-4 xl:left-10 top-14 w-32 xl:w-36" />
      <CartoonTree className="hidden lg:block absolute right-4 xl:right-10 top-14 w-32 xl:w-36 -scale-x-100" />
      <div className="relative max-w-4xl mx-auto px-4 lg:px-8 pt-2 pb-4 text-center">
        <div className="flex items-center justify-center gap-3 mb-1">
          <CartoonTree className="lg:hidden w-9 shrink-0" />
          <p className="text-xs md:text-sm font-bold tracking-[0.18em] uppercase text-[#166534]">
            Merry Christmas from Factory Direct Homes Center
          </p>
          <CartoonTree className="lg:hidden w-9 shrink-0 -scale-x-100" />
        </div>
        <p className="text-base md:text-xl font-semibold">{sale.name}</p>
        <p className="text-4xl md:text-6xl font-bold tracking-tight">{saleAmount(sale)} off retail</p>
        <p className="text-base md:text-xl font-semibold text-[#1f2937]">
          on {saleScope(sale)} · <span className="text-[#166534]">{saleDeadlineLabel(sale)}</span>
        </p>
        <p className="mt-2 text-xs text-[#374151] max-w-2xl mx-auto">
          {SALE_SUBJECT_TO} The discount applies to the retail base price of the home only;
          options, delivery, set-up, taxes and fees are extra.{" "}
          <Link href="/homes-on-sale" className="underline">
            Full terms
          </Link>
        </p>
      </div>
    </section>
  );
}

/** How the sale works, and what to do about it. Sits under the homepage's sale cards. */
export function HolidaySaleSteps({ sale }: { sale: SaleStatus }) {
  const steps = [
    { n: "1", title: "Choose your floor plan", href: "/floor-plans", link: "Browse floor plans" },
    { n: "2", title: "Pick your options and colors", href: "/design-your-home", link: "Design your home" },
    {
      n: "3",
      title: `Sign your order and place your deposit by ${sale.endDateLabel}`,
      href: "/showroom",
      link: "Plan a showroom visit",
    },
  ];
  return (
    <section
      aria-labelledby="how-the-sale-works"
      className="border-y-4 border-[#15803d] bg-white text-[#14532d]"
    >
      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8 md:py-10 text-center">
        <h2 id="how-the-sale-works" className="text-base md:text-lg font-bold uppercase tracking-wider mb-3">
          How the sale works
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left mb-6">
          {steps.map((s) => (
            <li key={s.n} className="flex md:flex-col gap-3 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] text-[#1f2937] p-4">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14532d] text-white text-lg font-bold"
              >
                {s.n}
              </span>
              <span>
                <span className="block font-bold leading-snug">{s.title}</span>
                <Link href={s.href} className="text-sm font-semibold text-[#14532d] underline">
                  {s.link}
                </Link>
              </span>
            </li>
          ))}
        </ol>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
          <GetPricingButton
            modelName={sale.name}
            className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 bg-[#15803d] text-white font-bold rounded-lg hover:bg-[#166534] transition-colors text-base"
          />
          <Link
            href="/homes-on-sale"
            className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 bg-white text-[#14532d] font-bold rounded-lg border-2 border-[#15803d] hover:bg-[#f0fdf4] transition-colors text-base"
          >
            See the Christmas Sale
          </Link>
          <a
            href={`tel:${dialable(BUSINESS.phoneDisplay)}`}
            data-track-location="holiday_sale_band"
            className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 bg-[#14532d] text-white font-bold rounded-lg hover:bg-[#166534] transition-colors text-base"
          >
            Call {BUSINESS.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
