import Link from "next/link";
import { GetPricingButton, TrackedPhoneLink } from "@/app/HomeSectionIslands";
import { BUSINESS, dialable } from "@/lib/business";
import {
  OVERSTOCK_FOOTNOTE,
  OVERSTOCK_HOMES,
  OVERSTOCK_PRICE_EXTRAS,
  formatOverstockPrice,
  overstockAvailability,
  overstockThisMonth,
} from "@/lib/overstock-homes";
import { todayInSaleZone } from "@/lib/sale";

// The clearance model, featured on /homes-on-sale (Kyle, 2026-12-05: "feature
// the clearance model showing Available December 16th for immediate delivery
// *See housing consultant for complete details or call us now!").
//
// Everything comes from src/lib/overstock-homes.ts, so the block disappears
// the day the home is taken off that list, and its date and footnote are the
// same ones the clearance page prints. The one dollar figure is the home's own
// clearance price, which Kyle set the same day ("$80,926 including the upgrades
// and document fee"); it is read from the data, never typed here, and it is
// the home's price as given, so no percent-off line sits beside it. The picture is
// Champion's rendering, so a page that renders this must also render
// SpecsDisclaimer (tests/disclaimers.test.ts lists this component).
export function ClearanceFeature() {
  const home = OVERSTOCK_HOMES[0];
  if (!home) return null;
  const availability = overstockAvailability(home);
  const thisMonth = overstockThisMonth(home, todayInSaleZone());
  const href = `/homes-on-sale/clearance#${home.id}`;

  return (
    <section className="bg-[#f0fdf4] border-b border-[#bbf7d0] py-8 lg:py-10" aria-labelledby="clearance-feature">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-2xl border border-[#bbf7d0] bg-white shadow-sm md:grid-cols-2">
          <Link href={href} className="relative block bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element -- one repo-served rendering, the same file the clearance page shows; a plain img keeps it out of the optimiser's srcset weight */}
            <img
              src={home.image}
              alt={home.imageAlt}
              width={1024}
              height={743}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span className="absolute left-3 top-3 rounded-full bg-[var(--color-orange)] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[var(--color-charcoal)]">
              Clearance model
            </span>
          </Link>
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#166534]">Clearance model · one available</p>
            <h2 id="clearance-feature" className="mt-1 text-2xl lg:text-3xl font-bold tracking-tight text-[#14532d]">
              {home.modelYear} Champion {home.series} {home.name}
            </h2>
            <p className="mt-1 text-sm text-[#374151]">
              {home.beds} bed · {home.baths} bath · {home.sqft.toLocaleString("en-US")} sq. ft. · {home.construction}
            </p>
            {home.price !== undefined && (
              <p className="mt-4">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#166534]">Clearance price</span>
                <span className="block text-4xl lg:text-5xl font-bold tracking-tight text-[#14532d]">
                  {formatOverstockPrice(home.price)}
                </span>
                <span className="block text-sm text-[#374151]">
                  {home.priceIncludes ? `Including ${home.priceIncludes}. ` : ""}
                  {OVERSTOCK_PRICE_EXTRAS}
                </span>
              </p>
            )}
            <p className="mt-4 text-xl lg:text-2xl font-bold text-[#14532d]">{availability}*</p>
            {thisMonth && (
              <p className="mt-1 text-base font-bold text-[#166534]">Home available for delivery THIS MONTH!</p>
            )}
            <p className="mt-3 text-sm text-[#374151]">
              Already built with its upgrades and colors chosen, so there is no build wait.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Link
                href={href}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#15803d] px-5 py-2 text-sm font-bold text-white hover:bg-[#166534] transition-colors"
              >
                See this home
              </Link>
              <GetPricingButton
                modelName={`Overstock ${home.series} ${home.name} ${home.modelNumber}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#15803d] px-5 py-2 text-sm font-bold text-[#14532d] hover:bg-[#f0fdf4] transition-colors"
              />
              <TrackedPhoneLink
                href={`tel:${dialable(BUSINESS.telephone)}`}
                location="clearance_feature"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-[#15803d] px-5 py-2 text-sm font-bold text-[#14532d] hover:bg-[#f0fdf4] transition-colors"
              >
                Call {BUSINESS.phoneDisplay}
              </TrackedPhoneLink>
            </div>
            <p className="mt-4 text-sm font-semibold text-[#1f2937]">*{OVERSTOCK_FOOTNOTE}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
