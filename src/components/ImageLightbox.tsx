"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { isDrawingImage, isOptimizableImage } from "@/lib/image-alt";
import { createPortal } from "react-dom";

// Click-to-enlarge for floor plans and photos. Floor-plan drawings are dense
// line art — buyers need them fullscreen and zoomable to read room dimensions,
// so the overlay offers a 2.5x zoom toggle (click the image) with scroll-pan.
// Navigation: arrows, arrow keys, and touch swipe move between images; the
// browser back button closes the overlay (a history entry is pushed on open)
// so mobile users don't get bounced off the listing when they instinctively
// hit back to leave a photo.
export interface LightboxImage {
  src: string;
  alt: string;
}

function Overlay({
  images,
  index,
  onClose,
  onNavigate,
}: {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onNavigate: (i: number) => void;
}) {
  const [zoomed, setZoomed] = useState(false);
  const img = images[index];
  const many = images.length > 1;

  const prev = useCallback(
    () => onNavigate((index - 1 + images.length) % images.length),
    [index, images.length, onNavigate],
  );
  const next = useCallback(
    () => onNavigate((index + 1) % images.length),
    [index, images.length, onNavigate],
  );

  // Reset zoom when the viewer moves to another image. Adjusted during render
  // against the previous index — React's documented pattern for derived state
  // — rather than in an effect, which renders the new image at the old zoom
  // level first and then immediately re-renders it unzoomed.
  const [zoomedFor, setZoomedFor] = useState(index);
  if (zoomedFor !== index) {
    setZoomedFor(index);
    setZoomed(false);
  }

  // Back button closes the lightbox instead of navigating away from the page.
  // Held in a ref so the history entry is pushed once on open, not re-pushed
  // every time the parent re-renders with a new onClose closure. Assigned in
  // an effect rather than during render — a render-phase ref write is not safe
  // under concurrent rendering.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const onPop = () => onCloseRef.current();
    window.history.pushState({ lightbox: true }, "");
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      // Closed via X/esc/backdrop: consume the entry we pushed.
      if (window.history.state?.lightbox) window.history.back();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && many) prev();
      else if (e.key === "ArrowRight" && many) next();
    };
    window.addEventListener("keydown", onKey);
    // Lock page scroll while open.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, prev, next, many]);

  // Touch swipe between images (disabled while zoomed — panning takes over).
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current || zoomed || !many) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) next();
      else prev();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] bg-black/92 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={img.alt}
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className={`${zoomed ? "overflow-auto" : "overflow-hidden flex items-center justify-center"} w-full h-full p-4 sm:p-8`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img.src}
          alt={img.alt}
          onClick={() => setZoomed((z) => !z)}
          className={
            zoomed
              ? "max-w-none w-[250%] sm:w-[180%] cursor-zoom-out mx-auto"
              : "max-w-full max-h-full object-contain cursor-zoom-in mx-auto"
          }
        />
      </div>

      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute top-3 right-3 sm:top-5 sm:right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white text-2xl leading-none transition-colors"
      >
        ×
      </button>

      {many && (
        <>
          <button
            aria-label="Previous image"
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white text-xl transition-colors"
          >
            ‹
          </button>
          <button
            aria-label="Next image"
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white text-xl transition-colors"
          >
            ›
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm tabular-nums">
            {index + 1} / {images.length}
          </div>
        </>
      )}

      <div className="absolute bottom-4 right-4 hidden sm:block text-white/70 text-xs">
        click image to zoom · esc to close
      </div>
    </div>,
    document.body,
  );
}

/** A single enlargeable image (hero/floor plan). When `images` is provided,
 * opening the hero drops the viewer into the FULL gallery (starting at
 * `index`, default 0) so buyers can move picture-to-picture from the first
 * click instead of being stuck on a solo image. */
export function ZoomableImage({
  src,
  alt,
  className,
  images,
  index = 0,
  priority = true,
  sizes = "(max-width: 1024px) 100vw, 50vw",
}: {
  src: string;
  alt: string;
  className?: string;
  images?: LightboxImage[];
  index?: number;
  /** Above-the-fold hero (the LCP element): preload and never lazy-load. */
  priority?: boolean;
  sizes?: string;
}) {
  const [openAt, setOpenAt] = useState<number | null>(null);
  const set = images && images.length > 0 ? images : [{ src, alt }];
  return (
    <>
      {/* Rendered through next/image (resized, AVIF/WebP) inside the caller's
          sized `relative` box; the full-resolution original only loads in the
          overlay. Hosts outside images.remotePatterns are served as-is. */}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={priority}
        fetchPriority={priority ? "high" : undefined}
        loading={priority ? undefined : "lazy"}
        unoptimized={!isOptimizableImage(src)}
        onClick={() => setOpenAt(Math.min(index, set.length - 1))}
        className={`${className ?? ""} cursor-zoom-in`}
        title="Click to enlarge"
      />
      {openAt !== null && (
        <Overlay images={set} index={openAt} onClose={() => setOpenAt(null)} onNavigate={setOpenAt} />
      )}
    </>
  );
}

/** A grid of enlargeable images with prev/next between them. */
export function LightboxGallery({
  images,
  gridClassName,
  imgClassName,
  sizes = "(max-width: 768px) 50vw, 33vw",
  initialCount,
  containDrawings = false,
}: {
  images: LightboxImage[];
  gridClassName?: string;
  /** Classes for each tile (aspect ratio, border, radius, object-fit). */
  imgClassName?: string;
  /** next/image `sizes` for the tiles, matching the grid's column widths. */
  sizes?: string;
  /** Tiles rendered before "Show all"; every image stays in the lightbox. */
  initialCount?: number;
  /** Show catalogue drawings/sheets whole instead of cropping them (plan pages). */
  containDrawings?: boolean;
}) {
  const [openAt, setOpenAt] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const limit = initialCount && !showAll && images.length > initialCount + 2 ? initialCount : images.length;
  // Tiles are resized thumbnails via next/image; the wrapper carries the
  // tile's aspect ratio and chrome, the image fills it with the caller's
  // object-fit. Below the fold, so lazy-loaded.
  const tile = imgClassName ?? "w-full aspect-[4/3] rounded-xl object-cover";
  const fit = /\bobject-contain\b/.test(tile) ? "object-contain" : "object-cover";
  return (
    <>
      <div className={gridClassName ?? "grid grid-cols-2 md:grid-cols-3 gap-4"}>
        {images.slice(0, limit).map((im, i) => (
          <div
            key={i}
            className={`relative overflow-hidden ${tile.replace(/\bobject-(cover|contain)\b/g, "")} ${/aspect-/.test(tile) ? "" : "aspect-[4/3]"}`}
          >
            <Image
              src={im.src}
              alt={im.alt}
              fill
              sizes={sizes}
              loading="lazy"
              unoptimized={!isOptimizableImage(im.src)}
              onClick={() => setOpenAt(i)}
              // A drawing or sheet is shown whole, never cropped like a photo.
              className={`${containDrawings && isDrawingImage(im.src) ? "object-contain p-2 bg-slate-50" : fit} cursor-zoom-in`}
              title="Click to enlarge"
            />
          </div>
        ))}
      </div>
      {limit < images.length && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-md border border-[var(--color-charcoal)]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[var(--color-charcoal)] hover:border-[var(--color-teal)] hover:text-[var(--color-teal)]"
          >
            Show all {images.length} images
          </button>
        </div>
      )}
      {openAt !== null && (
        <Overlay images={images} index={openAt} onClose={() => setOpenAt(null)} onNavigate={setOpenAt} />
      )}
    </>
  );
}
