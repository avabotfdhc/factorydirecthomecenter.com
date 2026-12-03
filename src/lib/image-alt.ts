/**
 * Alt text and image-URL helpers for catalogue photos.
 *
 * Champion's photo filenames carry the room in them
 * ("112-paramount-3260h32394-odyssey-bath.jpg", "lincoln-kitchen.webp"),
 * so gallery images can say what they show instead of "image 3".
 */

const SITE = "https://factorydirecthomescenter.com";

const ROOMS: [RegExp, string][] = [
  [/\b(primary|master)[-_ ]?(bath|bathroom)\b/, "primary bathroom"],
  [/\b(primary|master)[-_ ]?(bed|bedroom|suite)\b/, "primary bedroom"],
  [/\b(guest|second|2nd)[-_ ]?(bath|bathroom)\b/, "guest bathroom"],
  [/\bbath(room)?s?\b/, "bathroom"],
  [/\bbed(room)?s?\b/, "bedroom"],
  [/\bkitchen\b/, "kitchen"],
  [/\bisland\b/, "kitchen island"],
  [/\bpantry\b/, "pantry"],
  [/\bdining\b/, "dining area"],
  [/\bliving\b/, "living room"],
  [/\bfamily\b/, "family room"],
  [/\bgreat[-_ ]?room\b/, "great room"],
  [/\bden\b|\boffice\b|\bstudy\b/, "den"],
  [/\butilit(y|ies)\b|\blaundry\b|\bmud(room)?\b/, "utility room"],
  [/\bcloset\b|\bwic\b/, "walk-in closet"],
  [/\bentry\b|\bfoyer\b/, "entry"],
  [/\bporch\b|\bdeck\b|\bpatio\b/, "porch"],
  [/\bexterior\b|\bext\b|\bfront\b|\bfacade\b|\belevation\b/, "exterior"],
  [/\brear\b|\bback\b/, "rear exterior"],
  [/\binterior\b/, "interior"],
  [/\bfireplace\b/, "fireplace"],
  [/\bcutaway\b/, "construction cutaway"],
  // Champion's marketing art for a plan it has not photographed. Worth naming:
  // it tells a reader (and Google Images) this is an artist's impression, not a
  // photograph of a home that exists, which is the same thing SpecsDisclaimer
  // says in words. Ranked below the named rooms so "monte-dining" still wins.
  [/\brendering\b|\brender\b/, "exterior rendering"],
  [/\bdrone\b|\baerial\b/, "aerial exterior view"],
  [/\bhall(way)?\b/, "hallway"],
  // DealerTide's feed (Champion's listing photos, 2026-10-18) labels furnished
  // interior shots "staged" — "lincoln-staged-3" names the family, not a room.
  // Below the rooms so "kitchen-staged" is still the kitchen.
  [/\bstaged\b/, "staged interior"],
  [/\b(floor[-_ ]?plan|floorplan|plan|sales|apb|apf|lit|l-?10[12]|drawing|sheet|opt\d*)\b/, "floor plan sheet"],
  // Champion's shoots include close-ups of the ceiling (beams, fans, trim).
  [/\bceiling\b/, "ceiling detail"],
  [/\bdetails?\b/, "detail view"],
  // The listing's lead photo, "main-image" / "main". It is whatever the listing
  // leads with — a kitchen as often as the front of the home — so it is named
  // for what it is, never guessed to be the exterior. Last, so a drawing whose
  // filename also carries "main" stays a floor plan sheet.
  [/\bmain([-_ ]?image)?\b/, "main photo"],
];

/** Human words for what a catalogue photo shows, read from its filename. */
export function describeImageFile(src: string): string {
  const file = decodeURIComponent(src.split("?")[0].split("/").pop() || "")
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/\b\d{4}[hm]\d{2}[a-z0-9]*\b/g, " ") // model numbers
    .replace(/\b(aspire|paramount|prime|dutch|redman|champion|web|jpgs?|img|dsc|photo|image|banner)\b/g, " ")
    .replace(/[-_]+/g, " ")
    // Champion numbers repeat rooms: "…-bedroom2", "…-kitchen3". Every ROOMS
    // pattern ends in \b, and a digit straight after a letter is not a word
    // boundary, so those fell through to the generic alt. Split them.
    .replace(/([a-z])(\d)/g, "$1 $2")
    // The feed also glues room words together: "exteriorfront", "livingroom",
    // "utilityroom", "primarybedroom". Put the space back so \b can see them.
    .replace(/\b(exterior|interior|living|dining|utility|family|great|primary|master|guest|mud)(front|rear|room|bath|bathroom|bed|bedroom|closet)\b/g, "$1 $2");
  for (const [re, label] of ROOMS) if (re.test(file)) return label;
  return "";
}

/**
 * True when a catalogue image is a drawing, a sales sheet, or a file whose name
 * says nothing about what it shows. Those are drawn whole (object-contain on a
 * light panel); only an image named for a room or the exterior is treated as a
 * photo and cropped to fill a card or hero.
 *
 * This used to be decided by comparing the card image with the plan's drawing,
 * and the drawing was found with a regex that also matched the storage bucket's
 * own name ("/floor-plans/"), so every bucket image counted as a drawing: real
 * photos were shown shrunk inside a sheet frame, and model-numbered drawings
 * (/images/paramount/1668h22259.webp) were cropped like photos.
 */
export function isDrawingImage(src: string | undefined | null): boolean {
  const s = String(src || "");
  if (!s) return false;
  if (/\/previews\//i.test(s)) return true; // sheets rendered from Champion's PDFs
  const what = describeImageFile(s);
  return what === "" || what === "floor plan sheet";
}

/** "16×76" from a width and length in feet ("16", "76'"), or "" when either is unknown. */
export function planSizeLabel(width?: string | number | null, length?: string | number | null): string {
  const w = parseInt(String(width ?? ""), 10);
  const l = parseInt(String(length ?? ""), 10);
  return w > 0 && l > 0 ? `${w}×${l}` : "";
}

/**
 * Alt text for the i-th of n gallery images of a home. `size` ("16×76") is
 * optional and, when given, follows the plan name, so an image found in Google
 * Images on its own still says which home and which footprint it shows.
 */
export function planImageAlt(src: string, planName: string, homeType: string, i: number, n: number, size = ""): string {
  const type = (homeType || "manufactured home").toLowerCase();
  const what = describeImageFile(src);
  const named = size && !planName.includes(size) ? `${planName} ${size}` : planName;
  const home = `${named} ${type.includes("home") ? type : `${type} home`}`;
  if (what) return `${home} — ${what}${n > 1 ? ` (photo ${i + 1} of ${n})` : ""}`;
  return `${home} by Champion Homes${n > 1 ? ` — photo ${i + 1} of ${n}` : ""}`;
}

/** Absolute URL for an image path that may be site-relative. */
export function absoluteImageUrl(src: string | undefined | null): string {
  const s = String(src || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  return `${SITE}${s.startsWith("/") ? "" : "/"}${s}`;
}

/** Hosts next/image may optimise (must match next.config images.remotePatterns). */
export function isOptimizableImage(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return u.hostname.endsWith(".supabase.co") && u.pathname.startsWith("/storage/v1/object/public/");
  } catch {
    return false;
  }
}
