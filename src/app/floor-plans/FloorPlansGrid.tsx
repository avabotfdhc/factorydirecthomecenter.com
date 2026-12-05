"use client";

import { Fragment, useCallback, useMemo, useState, type ReactNode } from "react";
import { useLocationSearch } from "@/lib/use-browser-value";
import type { ApiFloorPlan } from "@/lib/api-content";
import { CompareTray, MAX_COMPARE } from "./CompareTray";
import { FloorPlanCard } from "@/components/FloorPlanCard";
import { jsonLdScript } from "@/lib/json-ld";

// Client-side filters over the server-fetched plan list. All cards are in the
// initial HTML (the unfiltered view), so crawlers see the full catalog. The
// homepage search bar deep-links here with ?type=&sqft=&beds=&baths=; those
// params are read from window.location in an effect (NOT useSearchParams,
// which would bail the whole grid out of server rendering and drop every
// card from the initial HTML).
const bedsRange = (p: ApiFloorPlan): [number, number] => [
  Math.min(p.bedsMin ?? p.beds, p.beds),
  Math.max(p.bedsMax ?? p.beds, p.beds),
];
const bedsLabel = (p: ApiFloorPlan) => {
  const [lo, hi] = bedsRange(p);
  return lo < hi ? `${lo}–${hi}` : String(p.beds);
};

// A plan matches "N+ beds" if any orderable configuration reaches N.
const matchesBeds = (p: ApiFloorPlan, min: number) => bedsRange(p)[1] >= min;

// Sorting. "Featured" is the catalog's own order, which is how the CMS ranks
// homes — it stays the default so the initial server HTML and the first client
// render agree. Price sorting reads whichever price string the card shows
// (an exact price, or the "From $X" band); plans with no number at all sort
// last either way rather than jumping to the top as $0.
type SortKey = "featured" | "sqft-desc" | "sqft-asc" | "beds-desc" | "baths-desc" | "price-asc" | "price-desc" | "name-asc";

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "sqft-desc": "Size: large to small",
  "sqft-asc": "Size: small to large",
  "beds-desc": "Most bedrooms",
  "baths-desc": "Most bathrooms",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  "name-asc": "Name: A–Z",
};

const priceValue = (p: ApiFloorPlan): number => {
  const n = Number(String(p.priceFrom || p.price || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : NaN;
};

// NaN prices always sort to the end, whichever direction is chosen.
const byPrice = (dir: 1 | -1) => (a: ApiFloorPlan, b: ApiFloorPlan) => {
  const av = priceValue(a);
  const bv = priceValue(b);
  if (Number.isNaN(av) && Number.isNaN(bv)) return 0;
  if (Number.isNaN(av)) return 1;
  if (Number.isNaN(bv)) return -1;
  return (av - bv) * dir;
};

function sortPlans(plans: ApiFloorPlan[], sort: SortKey): ApiFloorPlan[] {
  if (sort === "featured") return plans;
  const out = [...plans];
  switch (sort) {
    case "sqft-desc": out.sort((a, b) => b.sqft - a.sqft); break;
    case "sqft-asc": out.sort((a, b) => a.sqft - b.sqft); break;
    case "beds-desc": out.sort((a, b) => bedsRange(b)[1] - bedsRange(a)[1] || b.sqft - a.sqft); break;
    case "baths-desc": out.sort((a, b) => b.baths - a.baths || b.sqft - a.sqft); break;
    case "price-asc": out.sort(byPrice(1)); break;
    case "price-desc": out.sort(byPrice(-1)); break;
    case "name-asc": out.sort((a, b) => a.name.localeCompare(b.name)); break;
  }
  return out;
}

/** The promo band sits after this many cards: one desktop row, three phone cards. */
export const PROMO_AFTER = 3;

export function FloorPlansGrid({
  plans,
  promo,
}: {
  plans: ApiFloorPlan[];
  /**
   * A full-width band (the Design Your Home promo) rendered inside the grid
   * after the third card. It used to sit above the grid, where it pushed the
   * first home more than a screen down the page (Kyle, 2026-12-05). Rendered
   * by the server page and passed in, so it adds nothing to this bundle.
   */
  promo?: ReactNode;
}) {
  const [series, setSeries] = useState<string>("All");
  const [type, setType] = useState<string>("");
  const [width, setWidth] = useState<number>(0);
  const [minSqft, setMinSqft] = useState<number>(0);
  const [minBeds, setMinBeds] = useState<number>(0);
  const [minBaths, setMinBaths] = useState<number>(0);
  const [sort, setSort] = useState<SortKey>("featured");
  // Slugs the shopper has ticked for comparison, in the order they picked them.
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Seed filters from the homepage search deep link.
  //
  // These five are editable — the shopper changes them with the controls — so
  // they stay as state and the deep link only supplies the opening value. The
  // seed is applied DURING RENDER against the query string it came from, which
  // is React's documented way to reset state when an input changes. It used to
  // be a mount effect, which rendered the unfiltered grid first and the
  // filtered grid immediately after: a visible flash of the wrong homes for
  // anyone arriving from the homepage search.
  //
  // `useLocationSearch` is a useSyncExternalStore snapshot (empty on the
  // server, real in the browser), so this keeps the grid server-rendered —
  // see the note at the top of this file about why useSearchParams is wrong
  // here.
  const search = useLocationSearch();
  const seed = useMemo(() => {
    const q = new URLSearchParams(search);
    const num = (key: string) => (q.get(key) ? Number(q.get(key)) || 0 : null);
    return {
      type: q.get("type") ? (q.get("type") || "").replace("double", "multi") : null,
      width: num("width"),
      sqft: num("sqft"),
      beds: num("beds"),
      baths: num("baths"),
    };
  }, [search]);

  const [seededFrom, setSeededFrom] = useState("");
  if (seededFrom !== search) {
    setSeededFrom(search);
    // Only a param that is actually present overrides the current value, so a
    // filter the shopper has since cleared is not silently re-applied.
    if (seed.type !== null) setType(seed.type);
    if (seed.width !== null) setWidth(seed.width);
    if (seed.sqft !== null) setMinSqft(seed.sqft);
    if (seed.beds !== null) setMinBeds(seed.beds);
    if (seed.baths !== null) setMinBaths(seed.baths);
  }

  const seriesOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of plans) {
      if (p.series) counts.set(p.series, (counts.get(p.series) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [plans]);

  // Width options come from the catalog itself (14/16/24/28/32 today) so the
  // dropdown never offers a width with zero matches.
  const widthOptions = useMemo(() => {
    const widths = new Set<number>();
    for (const p of plans) if (p.widthFt) widths.add(p.widthFt);
    return [...widths].sort((a, b) => a - b);
  }, [plans]);

  const visible = useMemo(() => {
    const filtered = plans.filter((p) => {
      if (series !== "All" && p.series !== series) return false;
      if (type && !p.homeType.toLowerCase().includes(type)) return false;
      if (width && p.widthFt !== width) return false;
      if (minSqft && p.sqft < minSqft) return false;
      if (minBeds && !matchesBeds(p, minBeds)) return false;
      if (minBaths && p.baths < minBaths) return false;
      return true;
    });
    return sortPlans(filtered, sort);
  }, [plans, series, type, width, minSqft, minBeds, minBaths, sort]);

  // Compared plans keep pick order, and survive a filter change that would
  // otherwise hide them — the selection is the shopper's, not the filter's.
  const comparePlans = useMemo(
    () => compare.map((slug) => plans.find((p) => p.slug === slug)).filter((p): p is ApiFloorPlan => Boolean(p)),
    [compare, plans],
  );

  const toggleCompare = useCallback((slug: string) => {
    setCompare((current) =>
      current.includes(slug)
        ? current.filter((s) => s !== slug)
        : current.length >= MAX_COMPARE
          ? current
          : [...current, slug],
    );
  }, []);

  const filtersActive = type || width || minSqft || minBeds || minBaths;
  const selectCls =
    "shrink-0 px-3 py-2.5 bg-white border border-[var(--color-charcoal)]/15 rounded-lg text-sm text-[var(--color-charcoal)] min-h-12";

  // The ItemList schema is built here from the props rather than on the page:
  // anything a server component renders is also serialised into the page's
  // RSC payload, so the 100-item list shipped twice. Rendered from the full,
  // unfiltered list, it is identical on the server and on hydration.
  const itemListLd = useMemo(
    () =>
      jsonLdScript({
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: plans.slice(0, 100).map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `https://factorydirecthomescenter.com/floor-plans/${p.slug}`,
          name: p.name,
        })),
      }),
    [plans],
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: itemListLd }} />
      {/* Series filter — only shown when the catalog spans more than one series */}
      {seriesOptions.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 mb-4" role="group" aria-label="Filter floor plans by series">
          <FilterPill label={`All (${plans.length})`} active={series === "All"} onClick={() => setSeries("All")} />
          {seriesOptions.map(([name, count]) => (
            <FilterPill
              key={name}
              label={`${name} (${count})`}
              active={series === name}
              onClick={() => setSeries(name)}
            />
          ))}
        </div>
      )}

      {/* Spec filters — seeded from the homepage search */}
      {/* One swipeable row on a phone, where six wrapped selects stood four
          rows tall between the visitor and the first home; wraps as before
          from the sm breakpoint up. */}
      <div
        className="flex flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible items-center gap-2.5 mb-6 -mx-6 px-6 sm:mx-0 sm:px-0 pb-1 sm:pb-0"
        role="group"
        aria-label="Filter floor plans by specs"
      >
        <select aria-label="Home type" className={selectCls} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All Types</option>
          <option value="single">Single Wide</option>
          <option value="multi">Multi-Section</option>
          <option value="modular">Modular</option>
        </select>
        <select aria-label="Home width" className={selectCls} value={width || ""} onChange={(e) => setWidth(Number(e.target.value) || 0)}>
          <option value="">Any Width</option>
          {widthOptions.map((w) => (
            <option key={w} value={w}>{w}&#8242; wide</option>
          ))}
        </select>
        <select aria-label="Minimum size" className={selectCls} value={minSqft || ""} onChange={(e) => setMinSqft(Number(e.target.value) || 0)}>
          <option value="">Any Size</option>
          <option value="1000">1,000+ sq ft</option>
          <option value="1500">1,500+ sq ft</option>
          <option value="2000">2,000+ sq ft</option>
        </select>
        <select aria-label="Minimum bedrooms" className={selectCls} value={minBeds || ""} onChange={(e) => setMinBeds(Number(e.target.value) || 0)}>
          <option value="">Any Beds</option>
          <option value="2">2+ Beds</option>
          <option value="3">3+ Beds</option>
          <option value="4">4+ Beds</option>
          <option value="5">5+ Beds</option>
        </select>
        <select aria-label="Minimum bathrooms" className={selectCls} value={minBaths || ""} onChange={(e) => setMinBaths(Number(e.target.value) || 0)}>
          <option value="">Any Baths</option>
          <option value="1">1+ Baths</option>
          <option value="2">2+ Baths</option>
          <option value="3">3+ Baths</option>
        </select>
        {filtersActive ? (
          <button
            type="button"
            onClick={() => { setType(""); setWidth(0); setMinSqft(0); setMinBeds(0); setMinBaths(0); }}
            className="shrink-0 min-h-12 px-4 text-sm font-semibold text-[var(--color-teal)] hover:underline"
          >
            Clear filters
          </button>
        ) : null}
        <select
          aria-label="Sort floor plans"
          className={`${selectCls} sm:ml-auto`}
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
        >
          {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
            <option key={k} value={k}>
              Sort: {SORT_LABELS[k]}
            </option>
          ))}
        </select>
        <span className="shrink-0 whitespace-nowrap text-sm text-[var(--color-gray)]" aria-live="polite">
          {visible.length} of {plans.length} homes
        </span>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 ${compare.length ? "pb-24" : ""}`}>
        {visible.map((p, i) => {
          const selected = compare.includes(p.slug);
          // After the third card, or after the last one when a filter leaves
          // fewer than three.
          const promoHere = promo && i === Math.min(PROMO_AFTER, visible.length) - 1;
          return (
            <Fragment key={p.slug}>
            <FloorPlanCard
              plan={p}
              bedsLabel={bedsLabel(p)}
              bedsFlex={bedsRange(p)[0] < bedsRange(p)[1]}
              compareSlot={
                <label
                  className={`fp-compare ${selected ? "fp-compare-on" : "fp-compare-off"}${
                    !selected && compare.length >= MAX_COMPARE ? " opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    className="fp-compare-box"
                    checked={selected}
                    disabled={!selected && compare.length >= MAX_COMPARE}
                    onChange={() => toggleCompare(p.slug)}
                  />
                  <span>Compare</span>
                  <span className="sr-only">{p.name}</span>
                </label>
              }
            />
            {promoHere ? <div className="col-span-full">{promo}</div> : null}
            </Fragment>
          );
        })}
      </div>

      {/* Sticky compare bar — appears once something is ticked */}
      {compare.length > 0 && (
        <div
          // Stacks above the consent notice and the mobile action bar rather
          // than being hidden underneath them (see src/lib/bottom-bars.ts).
          style={{ bottom: "calc(var(--consent-h, 0px) + var(--mobile-bar-h, 0px))" }}
          className="fixed inset-x-0 z-40 bg-[var(--color-charcoal)] text-white shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex flex-wrap items-center gap-4">
            <p className="text-sm font-semibold">
              {compare.length} of {MAX_COMPARE} selected
              {comparePlans.length > 0 && (
                <span className="hidden sm:inline font-normal text-white/60">
                  {" "}
                  — {comparePlans.map((p) => p.name).join(", ")}
                </span>
              )}
            </p>
            <div className="flex items-center gap-3 ml-auto">
              <button
                type="button"
                onClick={() => setCompare([])}
                className="text-sm font-semibold text-white/70 hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                disabled={compare.length < 2}
                className="bg-[var(--color-lime)] text-white px-6 py-2.5 rounded-lg text-sm font-bold tracking-wider uppercase hover:bg-[var(--color-lime-dark)] hover:text-white disabled:opacity-50 disabled:hover:bg-[var(--color-lime)] disabled:hover:text-[var(--color-charcoal)] transition-colors"
              >
                {compare.length < 2 ? "Pick one more" : `Compare ${compare.length}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {compareOpen && comparePlans.length > 0 && (
        <CompareTray
          plans={comparePlans}
          bedsLabel={bedsLabel}
          onRemove={(slug) => {
            const next = compare.filter((s) => s !== slug);
            setCompare(next);
            if (next.length === 0) setCompareOpen(false);
          }}
          onClear={() => {
            setCompare([]);
            setCompareOpen(false);
          }}
          onClose={() => setCompareOpen(false)}
        />
      )}

      {visible.length === 0 && (
        <p className="text-center text-[var(--color-gray)] py-12">
          No homes match those filters right now — try widening the search or{" "}
          <a href="tel:+12603081457" className="text-[var(--color-teal)] font-semibold">call (260) 308-1457</a>{" "}
          to ask about ordering one.
        </p>
      )}
    </>
  );
}

function FilterPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-12 px-5 rounded-full text-sm font-semibold transition-colors border ${
        active
          ? "bg-[var(--color-teal)] text-white border-[var(--color-teal)]"
          : "bg-white text-[var(--color-charcoal)] border-[var(--color-charcoal)]/15 hover:border-[var(--color-teal)]/40 hover:text-[var(--color-teal)]"
      }`}
    >
      {label}
    </button>
  );
}
