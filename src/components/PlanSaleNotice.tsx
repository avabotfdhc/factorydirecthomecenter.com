import Link from "next/link";
import { SALE_SUBJECT_TO, saleAmount, type SaleStatus } from "@/lib/sale";

// The running sale, stated on every floor plan page (Kyle, 2026-12-05: "put
// the 25% on every floor plan page"). A buyer who lands on a plan from Google
// never sees the homepage, so the offer has to be on the plan itself.
//
// Driven by src/lib/sale.ts: it shows only while a phase is running AND that
// phase covers every floor plan we carry (a select-plans offer cannot be
// claimed on an arbitrary plan page), and it stops with the phase. The short
// qualifier stays beside the claim; the full terms are one link away. No
// dollar figure, no countdown.
export function PlanSaleNotice({ sale }: { sale: SaleStatus }) {
  if (!sale.active || !sale.allHomes) return null;
  const amount = saleAmount(sale);
  return (
    <div className="mb-6 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#166534]">{sale.name}</p>
      <p className="mt-0.5 text-2xl font-bold tracking-tight text-[#14532d]">{amount} off retail on this floor plan</p>
      <p className="mt-1 text-xs text-[#374151]">
        {amount} off our retail price of the base home, through {sale.endDateLabel}. Options, delivery, set-up,
        site work, taxes and fees are extra. {SALE_SUBJECT_TO}{" "}
        <Link href="/homes-on-sale" className="font-semibold text-[#14532d] underline">
          Sale terms
        </Link>
      </p>
    </div>
  );
}
