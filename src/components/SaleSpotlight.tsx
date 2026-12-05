import Link from "next/link";
import { GetPricingButton } from "@/app/HomeSectionIslands";
import { CatalogueImage } from "@/components/CatalogueImage";
import { PricingDisclaimer } from "@/components/Pricing";
import { BUSINESS, dialable } from "@/lib/business";
import { shortImageSrc } from "@/lib/image-src";
import { formatUsd } from "@/lib/sale-homes";
import { SHOW_SPOTLIGHT_PRICES } from "@/lib/price-visibility";
import { RETAIL_PRICE_DEFINITION, SALE_SUBJECT_TO, saleAmount, saleTerms, type SaleStatus } from "@/lib/sale";
import { spotlightHomes } from "@/lib/sale-spotlight";

// The twelve spotlight homes with photos and sale prices, on the main page
// (Kyle, 2026-12-03: "I don't see any pricing nor do I see photos"). See
// src/lib/sale-spotlight.ts for where the homes and the money come from.
//
// Kyle, 2026-12-05: no "12 Homes at 25% Off" wording. The offer is on every
// floor plan, and a count made it read as though only these twelve were on
// sale. The heading says every floor plan, the cards are examples, and on the
// homepage they sit directly under the sale headline so they start above the
// fold (`underHeadline`, which also drops the paragraph the headline already
// carries; the first row of photos then loads eagerly).
//
// The qualifier that changes what a price means (base home only, what is
// extra, the dates) stays in plain sight right under the heading and on every
// card; the long terms are in a <details> at the bottom of the section, still
// in the page for anyone, and any crawler, that wants them.
export function SaleSpotlight({
  sale,
  photos = {},
  underHeadline = false,
}: {
  sale: SaleStatus;
  /** Rendered straight under HolidaySaleHeadline, which states the offer and its qualifier. */
  underHeadline?: boolean;
  /** Catalogue card photo by plan slug, when the live catalogue has a better one. */
  photos?: Record<string, string>;
}) {
  const homes = spotlightHomes(sale);
  if (homes.length === 0) return null;
  const amount = saleAmount(sale);

  return (
    <section className={`bg-white ${underHeadline ? "pt-2 pb-12 lg:pb-16" : "py-12 lg:py-16"}`} aria-labelledby="sale-spotlight">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {underHeadline ? (
          <div className="text-center mb-4">
            <h2 id="sale-spotlight" className="text-lg lg:text-2xl font-bold tracking-tight text-[#14532d]">
              Every Floor Plan Is {amount} Off Retail
            </h2>
            <p className="text-sm text-[#374151]">
              Start with one of these, or{" "}
              <Link href="/floor-plans" className="font-semibold text-[#14532d] underline">
                browse every floor plan
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="text-center mb-8">
            <p className="text-sm font-bold tracking-[0.18em] uppercase text-[#166534] mb-2">{sale.name}</p>
            <h2 id="sale-spotlight" className="text-2xl lg:text-4xl font-bold tracking-tight text-[#14532d] mb-3">
              Every Floor Plan Is {amount} Off Retail
            </h2>
            <p className="text-base text-[#374151] max-w-3xl mx-auto">
              {amount} off our retail price of the base home on every Champion floor plan we carry, through{" "}
              {sale.endDateLabel}. Options, delivery, set-up, site work, taxes and fees are extra. {SALE_SUBJECT_TO}
            </p>
          </div>
        )}

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {homes.map(({ listing, title, size, retail, salePrice }, i) => {
            const src = shortImageSrc((listing.slug && photos[listing.slug]) || listing.image || "");
            const href = listing.slug ? `/floor-plans/${listing.slug}` : "/floor-plans";
            return (
              <li key={listing.modelNo} className="flex flex-col overflow-hidden rounded-xl border border-[#bbf7d0] bg-white shadow-sm">
                <Link href={href} className="relative block aspect-[4/3] bg-[#f0fdf4]">
                  {src && (
                    <CatalogueImage
                      src={src}
                      alt={`${title}, a ${listing.beds} bedroom ${listing.baths} bath Champion ${listing.homeType.toLowerCase()} home`}
                      className="object-cover"
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      eager={underHeadline && i < 3}
                    />
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-[#15803d] px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                    {amount} off
                  </span>
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-xl font-bold text-[#14532d]">
                    <Link href={href} className="hover:underline">{title}</Link>
                  </h3>
                  <p className="mt-1 text-sm text-[#374151]">
                    {listing.beds} bed · {listing.baths} bath · {listing.sqft.toLocaleString("en-US")} sq. ft. · {size}
                  </p>
                  {SHOW_SPOTLIGHT_PRICES ? (
                    <>
                      <p className="mt-4 text-xs font-bold uppercase tracking-wide text-[#166534]">Sale price, base home</p>
                      <p className="text-4xl font-bold tracking-tight text-[#14532d]">{formatUsd(salePrice)}</p>
                      <p className="mt-1 text-sm text-[#374151]">
                        {amount} off our retail price of {formatUsd(retail)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-4 text-2xl font-bold tracking-tight text-[#14532d]">{amount} off retail</p>
                      <p className="mt-1 text-sm text-[#374151]">Base home. Ask for a written, line-item quote.</p>
                    </>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <GetPricingButton
                      modelName={`${title} (${listing.modelNo})`}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#15803d] px-4 py-2 text-sm font-bold text-white hover:bg-[#166534] transition-colors"
                    />
                    <Link
                      href={href}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border-2 border-[#15803d] px-4 py-2 text-sm font-bold text-[#14532d] hover:bg-[#f0fdf4] transition-colors"
                    >
                      Photos &amp; floor plan
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/homes-on-sale"
            className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#15803d] px-7 py-3 text-base font-bold text-white hover:bg-[#166534] transition-colors"
          >
            See every floor plan in the sale
          </Link>
          <a
            href={`tel:${dialable(BUSINESS.phoneDisplay)}`}
            data-track-location="sale_spotlight"
            className="inline-flex min-h-[48px] items-center justify-center rounded-lg border-2 border-[#15803d] px-7 py-3 text-base font-bold text-[#14532d] hover:bg-[#f0fdf4] transition-colors"
          >
            Call {BUSINESS.phoneDisplay}
          </a>
        </div>

        <details className="mx-auto mt-8 max-w-3xl rounded-lg border border-gray-200 bg-gray-50 text-sm text-[#374151]">
          <summary className="cursor-pointer select-none px-4 py-3 font-semibold text-[#14532d]">
            Sale terms and pricing details
          </summary>
          <div className="space-y-2 border-t border-gray-200 px-4 py-3">
            <p>{RETAIL_PRICE_DEFINITION}</p>
            {saleTerms(sale).map((line) => (
              <p key={line}>{line}</p>
            ))}
            <PricingDisclaimer variant="short" />
          </div>
        </details>
      </div>
    </section>
  );
}
