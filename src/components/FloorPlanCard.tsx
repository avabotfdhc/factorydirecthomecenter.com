"use client";

import { useState } from "react";
import { CatalogueImage } from "@/components/CatalogueImage";
import { shortImageSrc } from "@/lib/image-src";
import { describeImageFile, isDrawingImage } from "@/lib/image-alt";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ApiFloorPlan } from "@/lib/api-content";
import PriceQuoteModal from "@/components/PriceQuoteModal";
import { DesignerCta } from "@/components/DesignerCta";

// One home in the /floor-plans grid.
//
// - Photo/Plan toggle: when the catalogue holds a dimensioned drawing for the
//   home it can be viewed in place (object-contain, padded, so the whole sheet
//   is readable) without leaving the grid.
// - "Get Pricing" opens the instant-quote modal instead of printing "Call for
//   pricing": the price is deliberately unpublished, so the card asks for the
//   lead rather than showing a dead label.
// The buttons sit OUTSIDE the <Link> — an interactive element nested in an
// anchor would navigate instead of toggling.

interface Props {
  plan: ApiFloorPlan;
  bedsLabel: string;
  bedsFlex: boolean;
  compareSlot?: React.ReactNode;
}

export function FloorPlanCard({ plan: p, bedsLabel, bedsFlex, compareSlot }: Props) {
  const t = useTranslations("card");
  const hasDrawing = Boolean(p.floorPlanImage && p.floorPlanImage !== p.image);
  const [view, setView] = useState<"photo" | "plan">("photo");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const showingPlan = hasDrawing && view === "plan";
  const src = showingPlan ? p.floorPlanImage : p.image;
  // A drawing or sales sheet is shown whole (contain); only an image named for
  // a room or the exterior is cropped to fill the card (src/lib/image-alt.ts).
  const isSheet = showingPlan || isDrawingImage(p.image);
  const hidePrice = /call for pricing/i.test(p.priceFrom || p.price || "") || !(p.priceFrom || p.price);

  return (
    <div className="fp-card">
      <div className="fp-card-media">
        <Link href={`/floor-plans/${p.slug}`} className="fp-card-link group" aria-label={`View the ${p.name} floor plan`}>
          {src ? (
            <CatalogueImage
              src={shortImageSrc(src)}
              alt={
                showingPlan
                  ? `${p.name} floor plan drawing — ${bedsLabel} bed ${p.baths} bath`
                  : isSheet
                    ? `${p.name} — ${bedsLabel} bed ${p.baths} bath manufactured home floor plan`
                    : `${p.name} ${(p.homeType || "manufactured home").toLowerCase()}, ${describeImageFile(p.image) || "photo"} — ${bedsLabel} bed ${p.baths} bath`
              }
              className={isSheet ? "fp-card-img-sheet" : "fp-card-img-cover"}
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-[var(--color-gray)] text-sm">{t("noPhoto")}</div>
          )}
          {!isSheet && <div className="fp-card-shade" />}
        </Link>

        {p.series && (
          <span className="fp-card-badge top-3 left-3 bg-[var(--color-teal)]">
            {p.series} Series
          </span>
        )}
        {bedsFlex && (
          <span className="fp-card-badge top-3 right-3 bg-[var(--color-lime)]">
            {bedsLabel} Bed
          </span>
        )}
        {p.virtualTour && !hasDrawing && (
          <span className="fp-card-badge bottom-3 right-3 bg-black/60">
            3D Tour
          </span>
        )}

        {hasDrawing && (
          <div
            className="absolute bottom-3 right-3 flex rounded-md bg-white/95 p-0.5 shadow-sm text-[11px] font-semibold border border-[var(--color-charcoal)]/10"
            role="group"
            aria-label={`${p.name} image view`}
          >
            <button
              type="button"
              onClick={() => setView("photo")}
              aria-pressed={view === "photo"}
              className={`px-2.5 py-1 rounded ${view === "photo" ? "bg-[var(--color-teal)] text-white" : "text-[var(--color-charcoal)]"}`}
            >
              {t("photo")}
            </button>
            <button
              type="button"
              onClick={() => setView("plan")}
              aria-pressed={view === "plan"}
              className={`px-2.5 py-1 rounded ${view === "plan" ? "bg-[var(--color-teal)] text-white" : "text-[var(--color-charcoal)]"}`}
            >
              {t("plan")}
            </button>
          </div>
        )}
      </div>

      <div className="fp-card-body">
        <div className="fp-card-head">
          <Link href={`/floor-plans/${p.slug}`} className="group">
            <h2 className="fp-card-title">{p.name}</h2>
          </Link>
          {!hidePrice && (
            <span className="text-sm font-bold text-[var(--color-lime-dark)] whitespace-nowrap">{p.priceFrom || p.price}</span>
          )}
        </div>
        <p className="fp-card-brand">
          {p.brand}
          {p.series ? ` · ${t("series", { series: p.series })}` : ""}
        </p>
        <div className="fp-card-specs">
          <span>{p.sqft.toLocaleString()} {t("sqft")}</span>
          <span className="fp-card-sep" aria-hidden="true">|</span>
          <span>{bedsLabel} {t("bed")}</span>
          <span className="fp-card-sep" aria-hidden="true">|</span>
          <span>{p.baths} {t("bath")}</span>
        </div>

        <div className="fp-card-actions">
          <button
            type="button"
            onClick={() => setQuoteOpen(true)}
            className="fp-card-cta"
          >
            {t("getPricing")}
          </button>
          <Link
            href={`/floor-plans/${p.slug}`}
            className="fp-card-cta-outline"
          >
            {t("viewPlan")}
          </Link>
        </div>
        <DesignerCta slug={p.slug} src="plan_card" location="floor_plan_card" className="fp-card-design" ariaLabel={`Design the ${p.name} in your colors`}>
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 20.5l4-1 11-11-3-3-11 11-1 4zM14.5 6.5l3 3" /></svg>
          {t("designIt")}
        </DesignerCta>
        {compareSlot && <div className="mt-3">{compareSlot}</div>}
      </div>

      <PriceQuoteModal isOpen={quoteOpen} onClose={() => setQuoteOpen(false)} modelName={p.name} series={p.series || "Champion"} />
    </div>
  );
}
