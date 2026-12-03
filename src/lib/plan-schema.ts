// The floor-plan detail page's structured data: ONE <script type="application/ld+json">
// carrying a single `@graph`, instead of the four separate blocks the page used
// to ship (a Product only when priced, a SingleFamilyResidence, a BreadcrumbList
// and the FAQ section's FAQPage), none of which referenced each other.
//
// Nodes, every one with an `@id` under the page URL so they can be linked:
//
//   #product      the home — ["Product", "SingleFamilyResidence"] with name,
//                 description, images, sku/mpn, brand, manufacturer, bedrooms,
//                 bathrooms, floorSize, the construction facts, and an Offer
//                 (#offer) sold by the canonical business node.
//   #breadcrumbs  Home › Floor Plans › <Series> Series › <Home>. The series
//                 crumb is why this page builds its own trail: it cannot be
//                 derived from the URL, so PageFooter stands down for
//                 /floor-plans/* (see tests/structured-data.test.ts).
//   #faq          the plan's own six questions (src/lib/plan-content.ts), so
//                 FAQSection renders with showSchema={false} on this page.
//   #webpage      the page itself, tying the others together: isPartOf the
//                 site's #website node, breadcrumb → #breadcrumbs, mainEntity
//                 → #product.
//
// THE PRICE GATE. Google's product-snippet rules require `offers`, `review` or
// `aggregateRating` on every Product, and an Offer must carry a `price`. Prices
// are hidden site-wide while SHOW_PRICES is off (src/lib/api-content.ts,
// src/lib/supabase-content.ts): every plan's `price` reads "Call for pricing",
// and the no-dollar-figure rule in AGENTS.md covers markup as much as prose —
// a price in the schema that the visible page does not show is also a Google
// merchant-listing violation. So while no numeric price exists the main node
// is a SingleFamilyResidence only, with no Offer (exactly what the page
// published before, now with the rest of the graph around it). The moment a
// numeric price comes through, the same node becomes
// ["Product", "SingleFamilyResidence"] with the full Offer — nothing else
// needs to change for the Product rich result to qualify.
//
// AVAILABILITY. Every home is built to order at Champion's plant, so the
// Offer says PreOrder. `onLot` flips it to InStock for a home that physically
// stands on the Auburn lot; nothing in the catalogue records that today (the
// DealerTide inventory feed is staged, never imported — see AGENTS.md), so
// the page never sets it. Wire it up from real data, never by hand.
//
// The seller is `businessRef()` — the canonical `#business` @id with an
// address — never a hand-written `{ "@type": "LocalBusiness", name: … }`
// stub, which would publish a second business with our name (the defect
// src/lib/business.ts exists to prevent, guarded in tests/structured-data.test.ts).

import type { ApiFloorPlanDetail } from "./api-content";
import { youtubeEmbedUrl, youtubeIdFrom, youtubeThumbnail, youtubeWatchUrl } from "./plan-video";
import { businessRef, SITE_URL } from "./business";
import { absoluteImageUrl, planImageAlt, planSizeLabel } from "./image-alt";

const MAX_SCHEMA_IMAGES = 20;
const IMAGE_CREDIT = "Champion Home Builders";
import type { PlanNarrative } from "./plan-content";
import { WEBSITE_ID, publisherRef } from "./seo";

export const SCHEMA_CONTEXT = "https://schema.org";

export interface PlanGraphInput {
  plan: ApiFloorPlanDetail;
  /** The page's own narrative: the series hub (breadcrumb), the opening
   *  paragraph (description fallback) and the plan's FAQs. */
  narrative: Pick<PlanNarrative, "hub" | "sections" | "faqs">;
  /** True only when this exact home stands on the Auburn lot today. */
  onLot?: boolean;
  /** "Now", for priceValidUntil. Injected by the tests. */
  today?: Date;
}

export interface PlanGraph {
  "@context": typeof SCHEMA_CONTEXT;
  "@graph": Record<string, unknown>[];
}

export const planUrl = (slug: string) => `${SITE_URL}/floor-plans/${slug}`;

/** The end of next calendar year, the conventional priceValidUntil for a
 *  standing (not time-limited) price. Always a full YYYY-MM-DD: schema.org's
 *  Date is xsd:date, and a reduced-precision value is a markup error. */
export function priceValidUntil(today: Date = new Date()): string {
  return `${today.getUTCFullYear() + 1}-12-31`;
}

/** The numeric price, or "" while prices are hidden ("Call for pricing"). */
export function numericPrice(price: string): string {
  const n = Number(String(price || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? String(n) : "";
}

const ENTITIES: Record<string, string> = {
  nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'",
  rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c", ndash: "\u2013", mdash: "\u2014", hellip: "\u2026",
};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&([a-z]+|#\d+);/gi, (m, e: string) => ENTITIES[e.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    // "<strong>suite</strong>." → "suite ." without this.
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

/** Cut long text at a sentence end (or a word, with an ellipsis). */
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const sentence = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
  if (sentence > max / 2) return head.slice(0, sentence + 1);
  const space = head.lastIndexOf(" ");
  return `${head.slice(0, space > 0 ? space : max).trimEnd()}…`;
}

/** Plain-text description, in the order the page itself prefers copy: the
 *  CMS `description`, then the hand-written body from /admin
 *  (`floor_plan_html`, rendered above the narrative), then the page's own
 *  generated opening paragraph — so the schema always describes what the
 *  visitor reads. */
export function planSchemaDescription(
  plan: Pick<ApiFloorPlanDetail, "name" | "description" | "floorPlanHtml" | "homeType" | "brand">,
  narrative: Pick<PlanNarrative, "sections">,
): string {
  const own = stripHtml(plan.description || "") || stripHtml(plan.floorPlanHtml || "");
  const opening = (narrative.sections[0]?.paragraphs ?? []).map(stripHtml).filter(Boolean).join(" ");
  const body = own || opening || `${plan.name} ${plan.homeType} by ${plan.brand || "Champion Homes"}.`;
  return clip(body, 500);
}

/** A box dimension as a PropertyValue in feet. The repo data files store
 *  "28'" and the CMS stores "28"; a bare number with no unit means nothing to
 *  a reader, so both publish as `value: 28, unitCode: "FOT"`. */
function dimension(name: string, raw: string): Record<string, unknown> | null {
  const text = String(raw || "").trim();
  if (!text) return null;
  const feet = parseInt(text, 10);
  return Number.isFinite(feet) && feet > 0
    ? { "@type": "PropertyValue", name, value: feet, unitCode: "FOT" }
    : { "@type": "PropertyValue", name, value: text };
}

export function buildPlanGraph({ plan, narrative, onLot = false, today }: PlanGraphInput): PlanGraph {
  const url = planUrl(plan.slug);
  const brand = plan.brand || "Champion Homes";
  const mpn = plan.modelNumber || "";
  const price = numericPrice(plan.price);
  // Card image first, then the gallery (photos before drawings), capped: a
  // home with Champion's full photo shoot has ~100 images, and the structured
  // data only needs enough to show the home, not every closet.
  const images = [...new Set([plan.image, ...plan.gallery].filter(Boolean).map(absoluteImageUrl))].slice(0, MAX_SCHEMA_IMAGES);
  // Prime is built at Champion's Decatur, IN plant; Aspire, Redman and Dutch in Topeka.
  const plant = /prime/i.test(plan.series) ? "Decatur" : "Topeka";

  const additionalProperty = [
    // `manufacturer` is a Product property; while the node is a residence
    // only, the maker is published the way the old block did it.
    price ? null : { "@type": "PropertyValue", name: "Manufacturer", value: brand },
    plan.homeType ? { "@type": "PropertyValue", name: "Home type", value: plan.homeType } : null,
    plan.series ? { "@type": "PropertyValue", name: "Series", value: `Champion ${plan.series}` } : null,
    dimension("Width", plan.width),
    dimension("Length", plan.length),
    { "@type": "PropertyValue", name: "Construction", value: `Factory-built at Champion's ${plant}, Indiana plant` },
  ].filter(Boolean);

  const offer = price
    ? {
        "@type": "Offer",
        "@id": `${url}#offer`,
        url,
        priceCurrency: "USD",
        price,
        priceValidUntil: priceValidUntil(today),
        itemCondition: "https://schema.org/NewCondition",
        availability: onLot ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
        seller: businessRef(),
      }
    : null;

  const product: Record<string, unknown> = {
    "@type": price ? ["Product", "SingleFamilyResidence"] : ["SingleFamilyResidence"],
    "@id": `${url}#product`,
    // "<brand> <name> (<model>)" — unless the plan has no family name and IS
    // the model number, where the parenthesis would just repeat it.
    name: mpn && !plan.name.toUpperCase().includes(mpn.toUpperCase()) ? `${brand} ${plan.name} (${mpn})` : `${brand} ${plan.name}`,
    description: planSchemaDescription(plan, narrative),
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    ...(images.length ? { image: images } : {}),
    // sku, mpn, brand and manufacturer are Product properties, so they ride
    // with the Product type. A residence-only node carries the model number
    // as its `identifier` (and the maker under additionalProperty), which is
    // what validated cleanly before this graph existed.
    ...(price
      ? {
          // Our catalogue code for this listing; the slug is unique per page
          // and carries the series ("aspire-1676h32107").
          sku: plan.slug,
          ...(mpn ? { mpn } : {}),
          brand: { "@type": "Brand", name: brand },
          manufacturer: { "@type": "Organization", name: brand },
        }
      : mpn
        ? { identifier: mpn }
        : {}),
    ...(plan.beds ? { numberOfBedrooms: plan.beds } : {}),
    ...(plan.baths ? { numberOfBathroomsTotal: plan.baths } : {}),
    ...(plan.sqft ? { floorSize: { "@type": "QuantitativeValue", value: plan.sqft, unitCode: "FTK" } } : {}),
    additionalProperty,
    ...(offer ? { offers: offer } : {}),
  };

  const crumbs = [
    { name: "Home", url: `${SITE_URL}/` },
    { name: "Floor Plans", url: `${SITE_URL}/floor-plans` },
    ...(narrative.hub ? [{ name: `${narrative.hub.name} Series`, url: `${SITE_URL}/series/${narrative.hub.slug}` }] : []),
    { name: plan.name, url },
  ];
  const breadcrumbs = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumbs`,
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
  };

  const faq = narrative.faqs.length
    ? {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: narrative.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  // The plan's YouTube video tour — only with a known upload date, which
  // Google requires on every VideoObject (src/lib/plan-video.ts).
  const youtubeId = youtubeIdFrom(plan.videoUrl);
  const video =
    youtubeId && plan.videoPublishedOn
      ? {
          "@type": "VideoObject",
          "@id": `${url}#video`,
          name: `${plan.name}: video from ${brand}`,
          description: planSchemaDescription(plan, narrative),
          thumbnailUrl: youtubeThumbnail(youtubeId),
          embedUrl: youtubeEmbedUrl(youtubeId),
          contentUrl: youtubeWatchUrl(youtubeId),
          uploadDate: plan.videoPublishedOn,
          publisher: publisherRef(),
          about: { "@id": `${url}#product` },
        }
      : null;

  const webpage: Record<string, unknown> = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: plan.name,
    isPartOf: { "@id": WEBSITE_ID },
    breadcrumb: { "@id": `${url}#breadcrumbs` },
    mainEntity: { "@id": `${url}#product` },
    ...(video ? { video: { "@id": `${url}#video` } } : {}),
    ...(images[0]
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            contentUrl: images[0],
            url: images[0],
            // The same words as the hero's alt text, so Google Images and an
            // answer engine read which home, which footprint and what view.
            caption: planImageAlt(images[0], plan.name, plan.homeType, 0, 1, planSizeLabel(plan.width, plan.length)),
            representativeOfPage: true,
            // Every catalogue image is Champion's (its photo library, its
            // DealerTide listing photos, its sales sheets). Credit, not a licence claim.
            creditText: IMAGE_CREDIT,
            creator: { "@type": "Organization", name: IMAGE_CREDIT },
          },
        }
      : {}),
    ...(plan.updatedAt ? { dateModified: plan.updatedAt } : {}),
  };

  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": [product, breadcrumbs, ...(faq ? [faq] : []), ...(video ? [video] : []), webpage],
  };
}
