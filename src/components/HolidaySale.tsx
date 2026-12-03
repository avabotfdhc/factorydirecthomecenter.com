import Link from "next/link";
import { BUSINESS, dialable } from "@/lib/business";
import {
  saleAmount,
  saleDeadlineLabel,
  saleScope,
  SALE_SUBJECT_TO,
  type SaleStatus,
} from "@/lib/sale";

// The Christmas look for a sale phase that sets `theme: "christmas"` in
// src/lib/sale.ts (Kyle, 2026-12-02: make the December campaign Christmas
// themed on the site, and more prominent). Everything here is driven by the
// running phase, so it disappears on its own when that phase ends.
//
// No animation (nothing to switch off for reduced motion), no image request
// (the lights are an inline SVG background), and no plan renderings, so the
// specs disclaimer rule does not apply to it.

const LIGHTS =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='96' height='20' viewBox='0 0 96 20'>" +
      "<path d='M0 3 Q24 9 48 3 T96 3' fill='none' stroke='#052e16' stroke-width='1.5'/>" +
      "<ellipse cx='12' cy='11' rx='3.5' ry='5' fill='#fde047'/>" +
      "<ellipse cx='36' cy='11' rx='3.5' ry='5' fill='#ffffff'/>" +
      "<ellipse cx='60' cy='11' rx='3.5' ry='5' fill='#f87171'/>" +
      "<ellipse cx='84' cy='11' rx='3.5' ry='5' fill='#fde047'/>" +
      "</svg>",
  );

/** A string of Christmas lights on an evergreen strip. Decorative only. */
export function HolidayLights({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`h-5 w-full bg-[#14532d] ${className}`}
      style={{
        backgroundImage: `url("${LIGHTS}")`,
        backgroundRepeat: "repeat-x",
        backgroundPosition: "center",
      }}
    />
  );
}

/**
 * The homepage's Christmas sale band: the offer, what it covers, its dates and
 * the two things a buyer can do about it. Sits above the hero so it is the
 * first thing on the page.
 */
export function HolidaySaleBand({ sale }: { sale: SaleStatus }) {
  return (
    <section aria-label="Christmas sales event" className="bg-[#7f1d1d] text-white">
      <HolidayLights />
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 md:py-10 text-center">
        <p className="text-sm md:text-base font-bold tracking-[0.18em] uppercase text-[#fde68a] mb-2">
          Merry Christmas from Factory Direct Homes Center
        </p>
        <p className="text-xl md:text-2xl font-semibold mb-1">{sale.name}</p>
        <p className="text-5xl md:text-7xl font-bold tracking-tight mb-2">
          {saleAmount(sale)} off retail
        </p>
        <p className="text-lg md:text-2xl font-semibold mb-2">on {saleScope(sale)}</p>
        <p className="text-[#fde68a] font-bold text-base md:text-lg mb-5">
          {saleDeadlineLabel(sale)}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-4">
          <Link
            href="/homes-on-sale"
            className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 bg-white text-[#7f1d1d] font-bold rounded-lg hover:bg-[#fef3c7] transition-colors text-base"
          >
            See the Christmas Sale
          </Link>
          <a
            href={`tel:${dialable(BUSINESS.phoneDisplay)}`}
            data-track-location="holiday_sale_band"
            className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 bg-[#14532d] text-white font-bold rounded-lg border border-white/40 hover:bg-[#166534] transition-colors text-base"
          >
            Call {BUSINESS.phoneDisplay}
          </a>
        </div>
        <p className="text-xs text-white/90 max-w-2xl mx-auto">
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
