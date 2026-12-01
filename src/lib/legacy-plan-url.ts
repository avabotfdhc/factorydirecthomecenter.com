// A last-chance match for a plan URL the catalogue does not have.
//
// Search Console (2026-11-29) still listed 55 "Not found (404)" URLs under
// /floor-plans. The ten it showed were all old slugs that already 301 (the
// list is Google's memory, last crawled before the redirects shipped), but the
// redirect tables in next.config.ts only cover slugs somebody wrote down. The
// site has renamed its plan URLs four times (the pre-CMS names, `paramount-*`,
// `dutch-aspire-*`, the family-name pages), and an old link in any other shape
// — a different series word, the family name dropped or added, capitals —
// answered 404 although the home it names is still for sale.
//
// So before a plan page answers 404 it asks here. The rule is strict on
// purpose: a redirect is returned only when the old URL names a current home,
// by Champion's model code or by the home's own name (a family sold in several
// lengths lands on its shortest). Anything else is still a 404. Sending every unknown URL to the catalogue would be a soft 404,
// which Google reports as an error of its own.

interface PlanRef {
  slug: string;
  modelNumber?: string | null;
}

/** Series words that have led a plan slug at one time or another. */
const SERIES_PREFIX = /^(?:dutch-aspire|paramount|aspire|redman|dutch|prime|champion)-/;

/** A Champion model code inside a slug: 2856H32103, 1676H32P01, 1636C11CHC1. */
const CODE_IN_SLUG = /\d{4}[hmc]\d{2}[a-z0-9]{3,4}/gi;

const codeOf = (plan: PlanRef): string =>
  (plan.modelNumber?.match(CODE_IN_SLUG)?.[0] || plan.slug.match(CODE_IN_SLUG)?.[0] || "").toUpperCase();

const stripSeries = (slug: string): string => {
  let s = slug;
  while (SERIES_PREFIX.test(s)) s = s.replace(SERIES_PREFIX, "");
  return s;
};

/** "aspire-woodward-2856h32103" → "woodward"; "prime-ridge" → "ridge". */
const nameOf = (slug: string): string =>
  stripSeries(slug)
    .replace(CODE_IN_SLUG, "")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

/** The other construction of the same box: …H… ⇄ …M…. */
const twinCode = (code: string): string =>
  /^\d{4}H/.test(code) ? code.replace(/^(\d{4})H/, "$1M") : code.replace(/^(\d{4})M/, "$1H");

export interface ResolveOptions {
  /**
   * Slugs the site already redirects away from (the `/floor-plans/*` sources in
   * next.config.ts). They are never a destination: when the catalogue falls
   * back to the repo copy it lists `dutch-aspire-*` homes whose own redirects
   * point at the `aspire-*` URL, so answering an `aspire-*` 404 with one would
   * be a permanent loop.
   */
  isRedirected?: (slug: string) => boolean;
  /**
   * True when the caller is another route (the sale-detail page): there the
   * requested slug matching a plan exactly is a redirect to that plan's page,
   * not a redirect to itself.
   */
  crossRoute?: boolean;
}

/**
 * The current slug an unknown plan URL should 301 to, or null for a real 404.
 * `plans` is the published catalogue (retired homes already filtered out).
 */
export function resolveLegacyPlanSlug(
  requested: string,
  allPlans: readonly PlanRef[],
  { isRedirected, crossRoute = false }: ResolveOptions = {},
): string | null {
  let slug: string;
  try {
    slug = decodeURIComponent(requested).trim().toLowerCase();
  } catch {
    return null;
  }
  if (!slug || slug.length > 120 || !/^[a-z0-9-]+$/.test(slug)) return null;

  const plans = isRedirected ? allPlans.filter((p) => !isRedirected(p.slug)) : allPlans;
  const done = (found: PlanRef | undefined) =>
    found && (crossRoute || found.slug !== requested) ? found.slug : null;

  // 1. Only the capitals were wrong.
  const sameSlug = plans.find((p) => p.slug === slug);
  if (sameSlug) return done(sameSlug);

  // 2. Champion's model code. Two homes can share one (Prime Richmond and
  //    Crown do), so the name in the old URL has to settle it or nothing does.
  const pickByCode = (code: string): PlanRef | undefined => {
    const matches = plans.filter((p) => codeOf(p) === code);
    if (matches.length <= 1) return matches[0];
    const name = nameOf(slug);
    const named = name ? matches.filter((p) => nameOf(p.slug) === name) : [];
    return named.length === 1 ? named[0] : undefined;
  };
  const codes = [...new Set((slug.match(CODE_IN_SLUG) ?? []).map((c) => c.toUpperCase()))];
  if (codes.length === 1) {
    const byCode = pickByCode(codes[0]) ?? pickByCode(twinCode(codes[0]));
    return done(byCode);
  }
  if (codes.length > 1) return null;

  // 3. No code: the home's own name (a bare "ridge", or the name behind
  //    another series word). A family sold in several lengths ("pierre",
  //    "woodward") lands on its shortest HUD-code home, the same rule the
  //    hand-written family redirects in search-console-redirects.ts follow, so
  //    an old family URL reaches that family instead of a 404.
  const name = nameOf(slug);
  if (name.length < 3) return null;
  const byName = plans.filter((p) => nameOf(p.slug) === name);
  if (byName.length === 0) return null;
  const hud = byName.filter((p) => !/^\d{4}M/.test(codeOf(p)));
  const pool = hud.length ? hud : byName;
  return done([...pool].sort((a, b) => codeOf(a).localeCompare(codeOf(b)) || a.slug.localeCompare(b.slug))[0]);
}
