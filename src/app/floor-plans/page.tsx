import type { Metadata } from "next";
import { getApiFloorPlans } from "@/lib/api-content";
import { gridPlan } from "@/lib/grid-plan";
import { FAQSection } from "@/components/FAQSection";
import { commonFAQs } from "@/lib/faqs";
import { FloorPlansGrid } from "./FloorPlansGrid";
import { SiteSearch } from "@/components/SiteSearch";
import { SpecsDisclaimer } from "@/components/SpecsDisclaimer";
import { DesignerPromo, pickDesignerExample } from "@/components/DesignerPromo";
import { PricingDisclaimer } from "@/components/Pricing";

const SITE = "https://factorydirecthomescenter.com";

export const metadata: Metadata = {
  title: "Champion Homes Floor Plans: Single Wide, Double Wide & Modular",
  description:
    "Every Champion single wide, double wide and modular floor plan we sell, with sizes, photos and drawings, from our Auburn, Indiana lot near Fort Wayne.",
  alternates: { canonical: `${SITE}/floor-plans` },
  openGraph: {
    title: "Champion Homes Floor Plans | Factory Direct Homes Center",
    description:
      "Browse Champion single wide, double wide and modular floor plans, quoted line by line from our lot in Auburn, Indiana.",
    url: `${SITE}/floor-plans`,
    type: "website",
    images: [{ url: `${SITE}/images/hero-home.jpg`, width: 1920, height: 1071, alt: "Factory Direct Homes Center - Champion Manufactured Homes in Auburn, Indiana" }],
  },
  twitter: { card: "summary_large_image", images: [{ url: `${SITE}/images/hero-home.jpg`, width: 1920, height: 1071, alt: "Factory Direct Homes Center - Champion Manufactured Homes in Auburn, Indiana" }] },
  keywords: [
    "manufactured home floor plans",
    "champion homes floor plans",
    "single wide floor plans",
    "double wide floor plans",
    "modular home floor plans",
  ],
};

// ISR: refreshed from the CMS every 5 min, so new/edited homes appear without a
// redeploy — but the API is hit at most once per window (not once per visitor),
// and Next serves the last-good copy if the API is briefly unavailable.
export const revalidate = 300;

export default async function FloorPlansPage() {
  const plans = await getApiFloorPlans();


  return (
    <div className="bg-[var(--color-cream)] text-[var(--color-charcoal)]">
      {/* The ItemList schema is rendered by FloorPlansGrid, from its props. */}
      {/* Hero. Kept short on purpose: a visitor who clicked "Floor Plans" should
          see homes on the first screen, on a phone as well as a desktop (Kyle,
          2026-12-05). The pricing note and the Design Your Home band used to
          sit between this and the grid and put the first home ~1,600px down. */}
      <section className="bg-[var(--color-charcoal)] text-[var(--color-cream)] py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-[var(--color-lime-on-dark)] mb-2">
            Champion Home Builders Dealer
          </p>
          <h1 className="font-serif text-3xl lg:text-5xl font-light tracking-tight mb-3">
            Manufactured &amp; Modular <span className="italic text-[var(--color-teal-light)]">Home Floor Plans</span>
          </h1>
          <p className="text-base text-white/70 max-w-3xl leading-relaxed">
            Browse {plans.length} Champion single wide, double wide and modular floor plans, each built
            to order with{" "}
            <a href="/options" className="text-[var(--color-lime-on-dark)] underline underline-offset-4">
              the factory options and finishes
            </a>{" "}
            you pick.
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 pt-6 lg:pt-8 pb-10 lg:pb-14">
        {plans.length === 0 ? (
          <p className="text-center text-[var(--color-gray)]">
            Our floor plans are being updated — please call{" "}
            <a href="tel:+12603081457" className="text-[var(--color-teal)] font-semibold">(260) 308-1457</a>{" "}
            and we&apos;ll help you find the right home.
          </p>
        ) : (
          <>
            <div className="mb-5 max-w-2xl"><SiteSearch /></div>
            {/* The grid is a client component, so every field passed here is
                serialised into the page a second time — see gridPlan(). */}
            <FloorPlansGrid
              plans={plans.map(gridPlan)}
              // Design Your Home, with one of these plans drawn as the example,
              // after the third home rather than above the first.
              promo={
                <DesignerPromo example={pickDesignerExample(plans)} location="floor_plans_index" heading="See any of these homes in your colors" />
              }
            />
          </>
        )}
        <SpecsDisclaimer className="mt-12" />
        <PricingDisclaimer variant="short" className="mt-6 max-w-3xl" />
      </section>

      {/* Prices are not published per home here. Every model's MSRP and sale
          price is on /homes-on-sale, from the master price sheet; a single
          "from" figure standing in for a whole home type only set an
          expectation the line-item quote had to climb away from. */}
      <section className="bg-white border-y border-[var(--color-charcoal)]/5">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
          <h2 className="font-serif text-2xl font-light mb-3">What a home costs</h2>
          <p className="text-[var(--color-charcoal)]/70 max-w-3xl mb-5">
            We sell factory direct from Auburn, Indiana, and deliver across Indiana, Ohio and
            Michigan. We quote every home line by line. The home, delivery, setup and site work are separate
            numbers. You see each one, and you hire your own contractors where that saves you money.
            The price depends on the plan, the options you choose and your property. That is why
            these cards show no single headline price.
          </p>
          <p className="text-sm text-[var(--color-charcoal)]/80">
<a href="/single-wide-homes" className="text-[var(--color-teal)] font-semibold underline underline-offset-4">
              Single wide homes
            </a>
            {" · "}
            <a href="/double-wide-homes" className="text-[var(--color-teal)] font-semibold underline underline-offset-4">
              Double wide homes
            </a>
            {" · "}
<a href="/homes-on-sale" className="text-[var(--color-teal)] font-semibold underline underline-offset-4">
              See what&rsquo;s on sale right now
            </a>
            {" · "}
            <a href="/guides/pricing" className="text-[var(--color-teal)] font-semibold underline underline-offset-4">
              How our line-item pricing works
            </a>
            {" · "}
            <a href="/contact-us" className="text-[var(--color-teal)] font-semibold underline underline-offset-4">
              Ask for a quote on any plan
            </a>
          </p>
        </div>
      </section>

      {/* FAQ (adds FAQPage schema) */}
      <FAQSection
        title="Floor Plan Questions"
        subtitle="Sizes, customization, pricing, and delivery"
        faqs={commonFAQs.homepage.slice(0, 6)}
      />
    </div>
  );
}
