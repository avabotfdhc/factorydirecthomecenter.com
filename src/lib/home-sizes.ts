// Home sizes: one shopping page per common Champion box size
// (/home-sizes/16x76) and a hub that lists every size we sell (/home-sizes).
//
// Why these pages exist (competitor review, 2026-12-11): Champion Homes Center
// in Topeka takes size searches ("14x60", "14 x 60", "40 x 14", "double wide
// floor plans") with thin plan pages, and we had no page that answers "which
// 16×76 homes can I buy". Every figure on these pages is computed from the live
// catalogue, never typed in, so a page stays true as plans come and go.
//
// Which sizes get a page: the box sizes with at least three HUD-code plans in
// the catalogue on 2026-12-12 (Supabase, active, non-retired, counted by the
// first four digits of the Champion model code), plus 14×60, the one 14-wide
// size with three plans and real search demand. A size not on this list is
// still on the hub, with its plan count, and its homes are in /floor-plans.
// Add a size here only when the catalogue holds three or more plans of it: a
// page with one home on it is a doorway page, not a shopping page.
import type { ApiFloorPlan } from "@/lib/api-content";
import { isMultiSectionHud, isSingleSectionHud } from "@/lib/grid-plan";

export interface HomeSize {
  /** URL segment, "16x76". */
  slug: string;
  width: number;
  length: number;
}

export const HOME_SIZES: HomeSize[] = [
  { slug: "14x60", width: 14, length: 60 },
  { slug: "16x60", width: 16, length: 60 },
  { slug: "16x66", width: 16, length: 66 },
  { slug: "16x68", width: 16, length: 68 },
  { slug: "16x72", width: 16, length: 72 },
  { slug: "16x76", width: 16, length: 76 },
  { slug: "24x48", width: 24, length: 48 },
  { slug: "28x48", width: 28, length: 48 },
  { slug: "28x52", width: 28, length: 52 },
  { slug: "28x56", width: 28, length: 56 },
  { slug: "28x60", width: 28, length: 60 },
  { slug: "28x64", width: 28, length: 64 },
  { slug: "28x68", width: 28, length: 68 },
  { slug: "32x60", width: 32, length: 60 },
  { slug: "32x68", width: 32, length: 68 },
];

export function homeSizeBySlug(slug: string): HomeSize | undefined {
  return HOME_SIZES.find((s) => s.slug === slug);
}

/** "16×76" — the multiplication sign, as the plan titles print it. */
export function sizeLabel(s: Pick<HomeSize, "width" | "length">): string {
  return `${s.width}×${s.length}`;
}

/** Single wides ship as one section, everything 24 ft and wider as two or more. */
export function isSingleWideSize(s: Pick<HomeSize, "width">): boolean {
  return s.width < 24;
}

// Champion's model code starts with the nominal box size: 1676H32107 is a
// 16×76, 2848H32P06 a 28×48. The CMS width/length columns say the same thing
// for nearly every plan; the code is the fallback when a column is blank.
const CODE_BOX = /^(\d{2})(\d{2})[A-Z]/i;

/** A plan's nominal box size, or null when neither the columns nor the code give one. */
export function planBox(p: Pick<ApiFloorPlan, "widthFt" | "lengthFt" | "modelNumber" | "slug">): { width: number; length: number } | null {
  if (p.widthFt && p.lengthFt) return { width: p.widthFt, length: p.lengthFt };
  const code = (p.modelNumber || "").trim() || (p.slug.match(/\d{4}[a-z]\w+$/i)?.[0] ?? "");
  const m = code.match(CODE_BOX);
  if (!m) return null;
  const width = Number(m[1]);
  const length = Number(m[2]);
  // A real box: single sections are 14–18 wide, multi-sections 24–32, and
  // every Champion home is between 30 and 80 feet long.
  if (![14, 16, 18, 24, 26, 28, 30, 32].includes(width) || length < 30 || length > 80) return null;
  return { width, length };
}

/** HUD-code plans only: the modular twin of a plan canonicalises to its HUD page. */
export function isHudPlan(p: ApiFloorPlan): boolean {
  return isSingleSectionHud(p) || isMultiSectionHud(p);
}

/** Every HUD-code plan of one box size. */
export function plansOfSize(plans: ApiFloorPlan[], size: Pick<HomeSize, "width" | "length">): ApiFloorPlan[] {
  return plans.filter((p) => {
    if (!isHudPlan(p)) return false;
    const box = planBox(p);
    return box !== null && box.width === size.width && box.length === size.length;
  });
}

export interface SizeRow {
  width: number;
  length: number;
  count: number;
  sqftMin: number;
  sqftMax: number;
  /** The page for this size, when it has one. */
  slug?: string;
}

/** Every box size in the catalogue, narrowest and shortest first, for the hub. */
export function sizeRows(plans: ApiFloorPlan[]): SizeRow[] {
  const rows = new Map<string, SizeRow>();
  for (const p of plans) {
    if (!isHudPlan(p)) continue;
    const box = planBox(p);
    if (!box) continue;
    const key = `${box.width}x${box.length}`;
    const row = rows.get(key) ?? { ...box, count: 0, sqftMin: Infinity, sqftMax: 0 };
    row.count += 1;
    if (p.sqft > 0) {
      row.sqftMin = Math.min(row.sqftMin, p.sqft);
      row.sqftMax = Math.max(row.sqftMax, p.sqft);
    }
    rows.set(key, row);
  }
  return [...rows.values()]
    .map((r) => ({
      ...r,
      sqftMin: Number.isFinite(r.sqftMin) ? r.sqftMin : 0,
      slug: homeSizeBySlug(`${r.width}x${r.length}`)?.slug,
    }))
    .sort((a, b) => a.width - b.width || a.length - b.length);
}

/** Square feet of ground a nominal box covers, before porches, steps or decks. */
export function boxFootprint(s: Pick<HomeSize, "width" | "length">): number {
  return s.width * s.length;
}

/** "Aspire and Prime", from the plans' own series labels. */
export function seriesList(plans: ApiFloorPlan[]): string {
  const names = [...new Set(plans.map((p) => p.series).filter(Boolean))].sort();
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Size-page links for a set of plans (the single- or double-wide page), sizes with no plan left out. */
export function sizeLinksFor(plans: ApiFloorPlan[]): { href: string; label: string; count: number }[] {
  return HOME_SIZES.map((s) => ({ s, count: plansOfSize(plans, s).length }))
    .filter(({ count }) => count > 0)
    .map(({ s, count }) => ({ href: `/home-sizes/${s.slug}`, label: sizeLabel(s), count }));
}
