// The plan slugs next.config.ts redirects away from, as one lookup. Used by the
// old-URL resolver (legacy-plan-url.ts) so it never sends a visitor to a URL
// that redirects again, or back to where they started.
import { legacyFloorPlanRedirects } from "./legacy-redirects";
import { retiredSeriesRedirects } from "./retired-series";
import { searchConsoleRedirects } from "./search-console-redirects";

const PREFIX = "/floor-plans/";

const REDIRECTED: ReadonlySet<string> = new Set(
  [...searchConsoleRedirects, ...retiredSeriesRedirects, ...legacyFloorPlanRedirects]
    .map((r) => r.source)
    .filter((source) => source.startsWith(PREFIX) && !/[:(*]/.test(source))
    .map((source) => source.slice(PREFIX.length).toLowerCase()),
);

export function isRedirectedPlanSlug(slug: string): boolean {
  return REDIRECTED.has(slug.toLowerCase());
}
