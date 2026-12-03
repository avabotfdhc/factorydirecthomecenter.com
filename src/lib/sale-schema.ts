// Structured data for the running sale (2026-12-02, with the December event).
//
// /homes-on-sale published no schema of its own, so a search or answer engine
// had only the page text to tell it an offer was running, on what, and until
// when. This is one @graph: the page, and the offer it describes.
//
// What it deliberately is not:
//   - not an Event/SaleEvent: Google's event guidelines exclude sales and
//     discounts, so that typing would only ever report errors;
//   - not a Product, and it carries no price: prices are hidden site-wide
//     (SHOW_PRICES), and a figure in markup the page does not show breaks the
//     no-dollar-figure rule. The discount is stated in words.
// The seller is businessRef(), the canonical business node, never a stub.

import { SITE_URL, businessRef } from "./business";
import { structuredData } from "./seo";
import { SALE_SUBJECT_TO, saleAmount, saleScope, type SaleStatus } from "./sale";

export const SALE_PAGE_URL = "/homes-on-sale";

/** The page + offer graph for the sale page, or null when no offer is running. */
export function saleSchemaGraph(sale: SaleStatus, image?: string) {
  if (!sale.active || !sale.phase) return null;
  const description = `${saleAmount(sale)} off the retail base price on ${saleScope(sale)}, through ${sale.endDateLabel}. ${SALE_SUBJECT_TO}`;
  const { "@context": _context, ...page } = structuredData.webPage({
    url: SALE_PAGE_URL,
    name: sale.name,
    description,
    image,
  });
  void _context;
  const offerId = `${SITE_URL}${SALE_PAGE_URL}#offer`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { ...page, mainEntity: { "@id": offerId } },
      {
        "@type": "Offer",
        "@id": offerId,
        name: sale.name,
        description,
        url: `${SITE_URL}${SALE_PAGE_URL}`,
        validFrom: sale.phase.startDate,
        validThrough: sale.phase.endDate,
        offeredBy: businessRef(),
        itemOffered: {
          "@type": "Service",
          name: "New Champion manufactured and modular homes, built to order",
          provider: businessRef(),
        },
      },
    ],
  };
}
