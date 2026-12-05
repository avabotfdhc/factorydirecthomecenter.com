import { OVERSTOCK_HOMES } from "@/lib/overstock-homes";
import { ClearanceFeature } from "@/components/ClearanceFeature";
import Link from "next/link";
import { shortImageSrc } from "@/lib/image-src";
import { SpecsDisclaimer } from "@/components/SpecsDisclaimer";
import { DesignerPromo, pickDesignerExample } from "@/components/DesignerPromo";
import Image from "next/image";
import { generateMetadata as genMeta } from "@/lib/seo";
import { FadeIn } from "@/components/VisualEffects";
import { H2 } from "@/components/Heading";
import { SaleDisclaimer } from "@/components/SaleDisclaimer";
import { PricingDisclaimer } from "@/components/Pricing";
import { SalesAlertForm } from "@/components/SalesAlertForm";
import { SaleHomesGrid } from "./SaleHomesGrid";
import { AllSaleHomesTable } from "./AllSaleHomesTable";
import { saleHomes, saleListings } from "@/lib/sale-homes";
import { getSaleStatus, saleAmount, saleDeadlineLabel, saleFaqs, saleScope, SALE_SUBJECT_TO } from "@/lib/sale";
import { saleSchemaGraph } from "@/lib/sale-schema";
import { FAQSection } from "@/components/FAQSection";
import { StructuredData } from "@/lib/seo";
import { CartoonTree, HolidayGarland } from "@/components/HolidaySale";
import { SHOW_SALE_PRICES } from "@/lib/price-visibility";

// ============================================
// HOMES ON SALE — current promotional campaign
// ============================================
// The campaign's discount, production month, and end date come from
// src/lib/sale.ts; the homes come from src/lib/sale-homes.ts. Nothing about the
// offer is hardcoded here, so the page can't drift out of sync with the terms —
// and once the end date passes it renders an honest "offer has ended" state
// instead of advertising a dead promotion.
// ============================================

// Re-render daily so the page flips itself to the expired state on the morning
// after the offer ends, without waiting for a deploy.
// Five minutes, not an hour: this page announces a dated offer, and the
// campaign turns over at midnight Eastern. At revalidate = 3600 the Fall
// event's first morning was served the ended Summer event at 25% — a
// discount higher than the one actually running.
export const revalidate = 300;

const CHRISTMAS_SHARE_IMAGE = "/images/sale/christmas-sale-share.jpg";

export function generateMetadata() {
  const sale = getSaleStatus();
  return genMeta({
    // Keep this short: the root layout appends " | Factory Direct Homes"
    // (23 chars), and the previous title ran to 91 with the suffix, so Google
    // truncated it mid-phrase. "Fall into Savings Sales Event" is the longest
    // sale name we run, and this lands at 57.
    title: sale.active
      ? `${sale.name}: ${sale.allHomes ? "" : "Up to "}${sale.discountPercent}% Off`
      : "Champion Floor Plans on Sale",
    description: sale.active
      ? `${sale.name}: save ${saleAmount(sale)} off retail base price on ${saleScope(sale)}, through ${sale.endDateLabel}. Factory Direct Homes Center, Auburn, Indiana. Subject to change and availability.`
      : "Featured Champion manufactured and modular homes at factory-direct pricing from Factory Direct Homes Center in Auburn, Indiana. Call for the discounts running right now.",
    keywords: [
      "manufactured homes sale",
      "champion floor plans sale",
      "champion homes discount",
      "factory direct sale",
      "mobile home clearance",
      "modular home sale",
    ],
    url: "/homes-on-sale",
    // A themed event gets its own share card, so a link posted on Facebook
    // shows the offer rather than the stock exterior.
    ...(sale.theme === "christmas" && {
      image: CHRISTMAS_SHARE_IMAGE,
      imageAlt: `${sale.name}: ${saleAmount(sale)} off retail on ${saleScope(sale)} at Factory Direct Homes Center, Auburn, Indiana`,
    }),
  });
}

export default function HomesOnSalePage() {
  // Recomputed per render (not per build) so an ISR refresh picks up the flip.
  const sale = getSaleStatus();
  const schema = saleSchemaGraph(sale, sale.theme === "christmas" ? CHRISTMAS_SHARE_IMAGE : undefined);
  const faqs = saleFaqs(sale);

  return (
    <div className="min-h-screen bg-white">
      {schema && <StructuredData data={schema} />}      {/* Hero */}
      {sale.theme === "christmas" && <HolidayGarland />}
      <section className="relative w-full flex items-center">
        <div className="absolute inset-0">
          <Image
            src="/images/2026-03-22-hero-autumn.webp"
            alt="Modern manufactured home with autumn landscaping"
            fill
            preload
            fetchPriority="high"
            className="object-cover"
            sizes="100vw"
          />
          <div
            className={
              sale.theme === "christmas"
                ? "absolute inset-0 bg-gradient-to-r from-[#14532d]/95 via-[#14532d]/85 to-[#166534]/75"
                : "absolute inset-0 bg-gradient-to-r from-[#1a365d]/95 via-[#1a365d]/80 to-[#2c7a7b]/70"
            }
          />
        </div>

        {sale.theme === "christmas" && (
          <>
            <CartoonTree className="hidden lg:block absolute z-10 bottom-0 left-6 xl:left-16 w-40 xl:w-48" />
            <CartoonTree className="hidden lg:block absolute z-10 bottom-0 right-6 xl:right-16 w-40 xl:w-48 -scale-x-100" />
          </>
        )}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-6">
          <FadeIn>
            <div className="text-center">
              {sale.active ? (
                <>
                  <div className="inline-flex items-center gap-2 bg-yellow-400 text-[#1a365d] px-4 py-1.5 rounded-full font-bold text-sm mb-2">
                    <span>{sale.theme === "christmas" ? "MERRY CHRISTMAS" : "SALES EVENT"}</span>
                  </div>

                  <p className="text-lg md:text-xl text-white font-semibold mb-1">{sale.name}</p>
                  {/* One H1 for the offer and what it covers, so the page's heading reads
                      "25% Off Every New Champion Floor Plan in Auburn, Indiana" rather than
                      just "25% OFF". The two visible lines keep their original sizes. */}
                  <h1 className="mb-2">
                    <span className="block text-4xl md:text-6xl font-bold text-white tracking-tight mb-2">
                      {saleAmount(sale).toUpperCase()} OFF
                    </span>
                    <span className="block text-xl md:text-2xl text-white/90 font-semibold">
                      {sale.allHomes ? "Every Champion Floor Plan We Carry" : "Select New Champion Floor Plans"}
                      <span className="sr-only"> in Auburn, Indiana</span>
                    </span>
                  </h1>
                  {/* The qualifier stays here, beside the claim, now that the full
                      terms are collapsed at the bottom of the page. */}
                  <p className="text-base text-white/90 max-w-2xl mx-auto mb-3">
                    {saleAmount(sale)} off the retail base price of your new Champion home. Options,
                    delivery, set-up, site work, taxes and fees are extra. {SALE_SUBJECT_TO}
                  </p>
                  <p className="text-yellow-300 font-bold mb-2 text-sm md:text-base">
                    {saleDeadlineLabel(sale)}
                  </p>
                  {/* A stepped campaign should say what comes next, so the first
                      tier ending doesn't read as the whole event ending. */}
                  {sale.nextPhase && (
                    <p className="text-white/70 text-sm mb-4">
                      Then up to {sale.nextPhase.discountPercent}% off through{" "}
                      {new Date(`${sale.nextPhase.endDate}T00:00:00Z`).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        timeZone: "UTC",
                      })}
                      .
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-1.5 rounded-full font-bold text-sm mb-4">
                    <span>THIS OFFER HAS ENDED</span>
                  </div>

                  <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                    Our {sale.name} Has Ended
                  </h1>
                  <p className="text-lg text-white/85 max-w-2xl mx-auto mb-3">
                    The homes below are still available to order at factory-direct pricing, and we
                    run new promotions regularly. Call or sign up below and we&rsquo;ll tell you
                    exactly what&rsquo;s discounted today.
                  </p>
                  <p className="text-white/70 font-medium mb-4 text-sm md:text-base">
                    Previous offer ended {sale.endDateLabel}
                  </p>
                </>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="#sale-homes"
                  className="inline-flex items-center justify-center px-6 py-3 bg-[#4d7c0f] hover:bg-[#3f6212] text-white font-bold rounded-lg transition-colors text-base"
                >
                  {sale.active ? "View Sale Homes" : "View These Homes"}
                  <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </Link>
              </div>

              <div className="mt-3 flex flex-wrap justify-center gap-4 text-white/70 text-xs md:text-sm">
                {["Factory Direct", "Champion Quality", "Delivered in IN, OH & MI"].map((badge) => (
                  <span key={badge} className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Section tabs */}
      <section className="bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2">
          <span className="px-6 py-2 bg-[#2c7a7b] text-white rounded-full font-medium" aria-current="page">
            {sale.active ? "On Sale" : "Featured Homes"}
          </span>
          <Link
            href="/homes-on-sale/clearance"
            className="px-6 py-2 bg-white text-gray-700 border border-gray-300 rounded-full font-medium hover:bg-gray-50"
          >
            {OVERSTOCK_HOMES.length > 0 ? `Overstock: ${OVERSTOCK_HOMES.length} available` : "Clearance"}
          </Link>
        </div>
      </section>

      {/* The clearance model, featured ahead of the sale list (Kyle, 2026-12-05). */}
      <ClearanceFeature />

      <div className="pt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-4">
              <H2 className="text-2xl md:text-3xl font-bold text-gray-900">
                {sale.active ? "Homes Included in This Sale" : "Featured Champion Homes"}
              </H2>
            </div>
          </FadeIn>
        </div>
      </div>

      <SaleHomesGrid
        homes={saleHomes.map((h) => ({ ...h, image: h.image && shortImageSrc(h.image) }))}
        discountPercent={sale.discountPercent}
        saleActive={sale.active}
        // Every sale home can be drawn in the buyer's colours before they ask
        // for its price. Shown after the third sale home (Kyle, 2026-12-05);
        // it used to sit under the full table at the foot of the page.
        promo={
          <DesignerPromo
              example={pickDesignerExample(
                saleHomes
                  .filter((h) => h.slug)
                  .map((h) => {
                    // the price sheet's "14'x32'" → width and length in feet
                    const m = /^(\d+)'?\s*[x×]\s*(\d+)/i.exec(h.size);
                    return {
                      slug: h.slug as string,
                      name: h.name,
                      series: h.series,
                      homeType: h.homeType,
                      modelNumber: h.modelNo,
                      widthFt: m ? Number(m[1]) : undefined,
                      lengthFt: m ? Number(m[2]) : undefined,
                      beds: h.beds,
                    };
                  }),
              )}
              location="homes_on_sale"
              heading="See a sale home in your colors before you ask for its price"
            />
        }
      />

      {/* What the shortlist above is. It sat between the hero and the homes;
          under them it still answers the question without pushing the first
          sale home down the page (Kyle, 2026-12-05). */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 text-center">
        <p className="text-base text-gray-600 max-w-3xl mx-auto">
                {!sale.active
                  ? `A shortlist of ${saleHomes.length} — twenty from Aspire and ten from Prime. All ${saleListings.length} floor plans are available to order at factory-direct pricing; the full list is below.`
                  : SHOW_SALE_PRICES
                    ? `The ${saleHomes.length} homes we publish a price on — twenty from Aspire and ten from Prime, half single-section and half multi-section in each, picked to span both ranges. All ${saleListings.length} of our floor plans are on sale at the same ${sale.discountPercent}% off retail; call for a price on any of the others.`
                    : `A shortlist of ${saleHomes.length} — twenty from Aspire and ten from Prime, half single-section and half multi-section in each, picked to span both ranges. All ${saleListings.length} of our floor plans are on sale at the same ${sale.discountPercent}% off retail; call for the price on any of them.`}
              </p>
      </div>

      {/* Every home on the price sheet, not just the featured ones */}
      <section id="all-homes" className="bg-white border-t border-gray-200 py-10 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <H2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Every Floor Plan on Sale
          </H2>
          <p className="text-lg text-gray-600 max-w-3xl mb-8">
            All {saleListings.length} Champion floor plans we sell
            {sale.active ? `, every one of them ${sale.discountPercent}% off retail` : ""}.{" "}
            {SHOW_SALE_PRICES ? (
              <>
                The {saleHomes.length} featured homes above show retail price, sale price and savings —
                every one straight from our master price sheet. Call{" "}
              </>
            ) : (
              <>Call{" "}</>
            )}
            <a href="tel:+12603081457" className="text-[#2c7a7b] font-semibold hover:underline">
              (260) 308-1457
            </a>{" "}
            for a price on any plan and we&rsquo;ll quote it in writing: retail price, the sale price and
            what you save.
          </p>
          <AllSaleHomesTable
            listings={saleListings.map((l) => ({ ...l, image: l.image && shortImageSrc(l.image) }))}
            discountPercent={sale.discountPercent}
            saleActive={sale.active}
          />

          <SpecsDisclaimer className="mt-10" />
        </div>
      </section>


      {/* The offer's own questions, with FAQPage markup from FAQSection. */}
      {faqs.length > 0 && <FAQSection title="Sale Questions" faqs={faqs} />}

      {/* Sales alert */}
      <section className="py-10 bg-gradient-to-r from-[#1a365d] to-[#2c7a7b]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold text-white mb-4">
              {sale.active ? "Get Our Sales Alerts" : "Be First to Hear About the Next Sale"}
            </h2>
            <p className="text-white/80 mb-8 max-w-2xl mx-auto">
              Sign up for our Sales Alert and we&rsquo;ll email you when new promotions, clearance
              inventory, and exclusive factory-direct deals go live.
            </p>
            <SalesAlertForm />
          </FadeIn>
        </div>
      </section>

      {/* Full terms, at the bottom and collapsed (Kyle, 2026-12-03), so they do
          not crowd the page. The short qualifier stays beside the offer in the
          hero; everything here is still in the page for readers and crawlers. */}
      <section className="bg-gray-100 py-8" aria-label="Sale terms">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <details className="rounded-xl border border-gray-200 bg-white">
            <summary className="cursor-pointer select-none px-5 py-4 text-base font-bold text-gray-900">
              Sale terms, conditions and pricing details
            </summary>
            <div className="space-y-6 border-t border-gray-200 p-5">
              <SaleDisclaimer variant="full" />
              <PricingDisclaimer variant="full" />
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
