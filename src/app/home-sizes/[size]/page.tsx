import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as genMeta } from "@/lib/seo";
import { getApiFloorPlans } from "@/lib/api-content";
import { HomeTypeLanding, homeTypeFacts } from "@/components/HomeTypeLanding";
import {
  HOME_SIZES,
  boxFootprint,
  homeSizeBySlug,
  isSingleWideSize,
  plansOfSize,
  seriesList,
  sizeLabel,
} from "@/lib/home-sizes";

// One page per common Champion box size. Which sizes, and why, is in
// src/lib/home-sizes.ts. Every number on the page comes from the plans of that
// size in the live catalogue; the copy around them is written per width class
// (single section vs. multi-section), not per size, so it says only what is
// true of every home on the page.

export const dynamicParams = false;
// Same five-minute window as /floor-plans, so a plan added in the CMS appears here too.
export const revalidate = 300;

export function generateStaticParams() {
  return HOME_SIZES.map((s) => ({ size: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ size: string }> }): Promise<Metadata> {
  const { size } = await params;
  const s = homeSizeBySlug(size);
  if (!s) return {};
  const single = isSingleWideSize(s);
  return genMeta({
    title: `${s.slug} ${single ? "Single Wide" : "Double Wide"} Mobile Homes for Sale, Indiana`,
    description: `Every Champion ${sizeLabel(s)} ${single ? "single wide" : "double wide"} we sell, with square feet, bedrooms and floor plans, from an authorized Champion dealer in Auburn, IN.`,
    keywords: [
      `${s.slug} mobile home`,
      `${s.width} x ${s.length} mobile home`,
      `${s.slug} ${single ? "single wide" : "double wide"}`,
      `${s.slug} manufactured home floor plans`,
      `${s.slug} mobile homes for sale indiana`,
    ],
    url: `/home-sizes/${s.slug}`,
  });
}

export default async function HomeSizePage({ params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  const s = homeSizeBySlug(size);
  if (!s) notFound();

  const all = await getApiFloorPlans();
  const plans = plansOfSize(all, s);
  const facts = homeTypeFacts(plans);
  const single = isSingleWideSize(s);
  const label = sizeLabel(s);
  const series = seriesList(plans);
  const footprint = boxFootprint(s).toLocaleString("en-US");
  const others = HOME_SIZES.filter((o) => o.slug !== s.slug && isSingleWideSize(o) === single);

  const faqs = [
    {
      question: `How many square feet is a ${s.slug} mobile home?`,
      answer: facts.sqft
        ? `The ${label} homes we sell have ${facts.sqft} square feet of living space. The box itself is a nominal ${s.width} by ${s.length} feet; each plan page lists the home's exact dimensions from Champion's drawing.`
        : `A ${label} box is a nominal ${s.width} by ${s.length} feet. Each plan page lists the home's exact dimensions and living space from Champion's drawing.`,
    },
    {
      question: `How many bedrooms can a ${s.slug} have?`,
      answer: facts.beds
        ? `The ${label} plans we sell today have ${facts.beds} bedrooms. Some plans can be ordered with a different bedroom count; the plan page says so when they can.`
        : "It depends on the plan; each plan page lists its bedrooms and baths.",
    },
    {
      question: `Is a ${s.slug} a single wide or a double wide?`,
      answer: single
        ? `A ${label} is a single wide: it is built and shipped as one section, ${s.width} feet wide.`
        : `A ${label} is a double wide: it is built as two sections that travel separately and are joined on your foundation.`,
    },
    {
      question: `Will a ${s.slug} fit on my lot?`,
      answer: `The box covers about ${footprint} square feet of ground before steps, porches or decks. Setbacks, lot coverage and minimum home sizes are set by your town or county, so ask the local zoning office what applies to your parcel before you order.`,
    },
  ];

  // HomeTypeLanding renders the specs and pricing disclaimers under the grid,
  // and its FAQSection publishes the page's one FAQPage node.
  return (
      <HomeTypeLanding
        eyebrow={`Champion ${single ? "Single Wide" : "Multi-Section"} Homes · ${label}`}
        heading={`${s.slug} ${single ? "Single Wide" : "Double Wide"} Homes`}
        headingAccent="for Sale"
        intro={`Every Champion ${label} HUD-code home we sell${series ? `, from the ${series} series` : ""}. Compare the floor plans and ask for a line-item quote on any of them.`}
        plans={plans}
        faqs={faqs}
        points={[
          {
            title: `What ${label} means`,
            body: `${label} is Champion's nominal box size: ${s.width} feet wide and ${s.length} feet long. The finished home measures less than the box, and the floor plan on each plan page gives its exact measurements. ${facts.sqft ? `Living space in the ${label} plans here runs ${facts.sqft} square feet.` : ""}`,
          },
          single
            ? {
                title: "One section, one trip",
                body: `A single wide is built and delivered as one section. At ${s.width} feet wide it travels as an oversize load on its own chassis, so the route to your land matters: tell us about tight turns, low wires or a soft lane when we quote delivery.`,
              }
            : {
                title: "Two sections, joined on site",
                body: "A double wide is built as two sections in the factory, each delivered on its own chassis as an oversize load and joined on your foundation along the marriage line. The width makes room for a full living room, kitchen and a primary suite away from the other bedrooms.",
              },
          {
            title: "Ground it covers",
            body: `A ${label} box covers about ${footprint} square feet before steps, a porch or a deck. Your town or county sets setbacks and lot coverage, and some set a minimum home width or size, so check with the local zoning office before you buy land or order a home.`,
          },
          {
            title: "What we do and what you arrange",
            body: "We sell the home, quote it line by line and arrange delivery. You hire your own contractors for site work, the foundation and set-up, and you choose your own lender.",
          },
        ]}
        sizeLinks={others
          .map((o) => ({ href: `/home-sizes/${o.slug}`, label: sizeLabel(o), count: plansOfSize(all, o).length }))
          .filter((o) => o.count > 0)}
        related={[
          { href: "/home-sizes", label: "Every home size" },
          { href: single ? "/single-wide-homes" : "/double-wide-homes", label: single ? "All single wides" : "All double wides" },
          { href: "/guides/single-wide-vs-double-wide", label: "Single wide vs. double wide" },
          { href: "/homes-on-sale", label: "Homes on sale" },
          { href: "/design-your-home", label: "Design your home's exterior" },
          { href: "/contact-us", label: "Ask for a quote" },
        ]}
      />
  );
}
