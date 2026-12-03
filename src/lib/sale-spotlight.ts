// The twelve homes the December campaign spotlights, with their prices.
//
// Kyle, 2026-12-03: the sale has to show pricing and photos on the main page,
// not only "Get Pricing". He chose these twelve for the campaign (three Aspire
// singles, three Aspire doubles, three Prime singles, three Prime doubles) and
// chose to publish their prices on the homepage and in the ads while every
// other price on the site stays hidden (SHOW_PRICES / SHOW_SALE_PRICES are
// still off, and Ava still quotes no dollar figure).
//
// Nothing about money is typed here. Retail comes from the master price sheet
// through `saleListings`, and the sale price is computed from it and the
// running phase, so the figures follow the sheet and stop with the sale.
// No price goes into structured data: an Offer price would have to match a
// plan page that shows none.

import { saleListings, type SaleListing } from "./sale-homes";
import { salePriceFor, type SaleStatus } from "./sale";

/** Champion model numbers, in display order. */
export const SPOTLIGHT_MODELS = [
  // Aspire single wides
  "1452H21081", "1666H32085", "1676H32091",
  // Aspire double wides: Monroe 28x40, Brighton 28x52, Fillmore 28x64
  "2840H32024", "2852H32170", "2864H32060",
  // Prime single wides: Peak, Vertex, Ridge
  "1456H22P01", "1666H32P01", "1676H32P01",
  // Prime double wides: Estill, Apex, The Grand
  "2844H32P01", "2856H32P01", "2868H42P01",
] as const;

export interface SpotlightHome {
  listing: SaleListing;
  /** "Aspire Brighton" for a named plan, "Aspire 16x76 Single Wide" for a code-named one. */
  title: string;
  /** "28 x 52" */
  size: string;
  retail: number;
  salePrice: number;
}

function titleCase(s: string): string {
  return s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

function cleanSize(size: string): string {
  const m = size.match(/(\d+)\D+(\d+)/);
  return m ? `${m[1]} x ${m[2]}` : size;
}

/** The spotlight homes with prices for the running phase; empty when no sale runs. */
export function spotlightHomes(sale: SaleStatus): SpotlightHome[] {
  if (!sale.active) return [];
  return SPOTLIGHT_MODELS.flatMap((model) => {
    const listing = saleListings.find((l) => l.modelNo === model);
    if (!listing || !listing.msrp) return [];
    const size = cleanSize(listing.size);
    const codeNamed = listing.name === listing.modelNo;
    // "52' Brighton" is the price sheet's row label; the length is in the size.
    const name = titleCase(listing.name.replace(/^\d+'\s*/, ""));
    const kind = listing.homeType === "Single Wide" ? "Single Wide" : "Double Wide";
    const title = codeNamed ? `${listing.series} ${size.replace(" x ", "x")} ${kind}` : `${listing.series} ${name}`;
    return [{ listing, title, size, retail: listing.msrp, salePrice: salePriceFor(listing.msrp, sale.discountPercent) }];
  });
}

/** Catalogue slugs of the spotlight homes, for looking up their galleries. */
export function spotlightSlugs(): string[] {
  return SPOTLIGHT_MODELS.flatMap((model) => {
    const slug = saleListings.find((l) => l.modelNo === model)?.slug;
    return slug ? [slug] : [];
  });
}

// Matched against the FILE NAME only: every catalogue URL contains the bucket
// name "floor-plans", so a pattern run over the whole URL calls every photo a
// drawing (the same trap AGENTS.md records for DRAWING_RE).
const DRAWING = /floor-?plan|layout|-opt\d|drawing|schematic|blueprint|-sales\b/i;
const EXTERIOR = /exterior|rendering|elevation/i;
// A named room is a photograph. Champion's "main image" and the legacy banners
// for several Aspire homes are floor-plan drawings with no hint in the name,
// so a room photo is preferred over them.
const ROOM = /kitchen|living|dining|bedroom|bath|great-room|family/i;

function fileName(url: string): string {
  return url.split("?")[0].split("/").pop() ?? "";
}

/**
 * The picture a spotlight card should lead with: an exterior when the gallery
 * has one, then a named room, then its first image, never a floor-plan drawing or a
 * rendered sales sheet. "" when the gallery holds only drawings.
 */
export function pickSpotlightPhoto(gallery: string[]): string {
  const photos = gallery.filter((u) => u && !u.includes("/previews/") && !DRAWING.test(fileName(u)));
  return (
    photos.find((u) => EXTERIOR.test(fileName(u))) ??
    photos.find((u) => ROOM.test(fileName(u))) ??
    photos[0] ??
    ""
  );
}
