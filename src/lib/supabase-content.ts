// Supabase floor-plan adapter — the new, owned CMS.
//
// This reads floor plans from the "FDHC Site" Supabase project (Postgres +
// Storage) via the PostgREST REST API, mapping rows to the same ApiFloorPlan /
// ApiFloorPlanDetail types the pages already render. It is dependency-free
// (plain fetch, like the CMS and DealerTide adapters) so no client SDK is
// added to the bundle.
//
// api-content.ts prefers this source when NEXT_PUBLIC_SUPABASE_URL and
// NEXT_PUBLIC_SUPABASE_ANON_KEY are set (both live only in Vercel env, never
// committed). Until those are set the site keeps sourcing from the DealerTide
// feed / legacy CMS exactly as before — so flipping the env vars IS the
// source-switch, and unsetting them instantly rolls back.
//
// Reads use the anon (publishable) key with RLS: only rows where is_active =
// true are ever returned to the public site. All writes happen server-side in
// the admin with the service-role key and never touch this module.

import { pickDrawing, type ApiFloorPlan, type ApiFloorPlanDetail } from "./api-content";
import { encodeImageUrl } from "./encode-url";
import { isDrawingImage } from "./image-alt";
import {
  isRetryableStatus,
  recallGood,
  rememberGood,
  RetryableHttpError,
  withRetry,
} from "./resilient-fetch";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// Public storage bucket that holds banner/gallery images and brochure PDFs.
const STORAGE_BUCKET = "floor-plans";

// Pre-launch prices stay hidden site-wide (parity with the CMS/feed adapters).
const SHOW_PRICES = false;

export function supabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

/** Resolve a stored image reference to a loadable URL. Absolute URLs pass
 *  through (encoded); site-relative paths ("/images/...", files shipped in
 *  public/) are served by the site itself; bare storage keys resolve against
 *  the public storage bucket. Most catalogue rows carry "/images/..." paths,
 *  so treating them as storage keys pointed 400+ images at an empty bucket.
 *
 *  The S3 banners imported from the legacy CMS are stored already encoded
 *  ("…/Dutch%20Aspire%201440H11065.png"); encodeImageUrl leaves those escapes
 *  alone instead of turning them into "%2520" (see encode-url.ts). */
function imgUrl(ref?: string | null): string {
  const s = String(ref || "").trim();
  if (!s) return "";
  if (/^https?:\/\//.test(s)) return encodeImageUrl(s);
  if (s.startsWith("/")) return encodeImageUrl(s);
  return encodeImageUrl(`${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${s}`);
}

function formatPrice(raw: unknown): string {
  if (!SHOW_PRICES) return "Call for pricing";
  const n = Number(String(raw ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? `$${Math.round(n).toLocaleString("en-US")}` : "Call for pricing";
}

interface FloorPlanRow {
  slug: string;
  name?: string;
  title?: string;
  price?: number | string | null;
  sqft?: number | null;
  beds?: number | null;
  baths?: number | null;
  home_type?: string | null;
  series?: string | null;
  brand?: string | null;
  model_number?: string | null;
  length?: string | null;
  width?: string | null;
  description?: string | null;
  floor_plan_html?: string | null;
  banner_image?: string | null;
  brochure_url?: string | null;
  virtual_tour?: string | null;
  video_url?: string | null;
  video_published_on?: string | null;
  updated_at?: string | null;
  floor_plan_images?: { path: string; kind?: string | null; sort_order?: number | null }[];
  floor_plan_documents?: { path: string; title?: string | null; kind?: string | null; sort_order?: number | null }[];
}

// One REST read, hardened against the intermittent Vercel→Supabase network
// failures that periodically emptied the catalogue (see resilient-fetch.ts):
// transient errors and 5xx/429 are retried with a short backoff, and when
// every attempt fails we serve the last response this instance got for the
// same query rather than letting the caller fall back to thin repo data or a
// 404. A 4xx answer is the database talking — never retried, never faked.
async function rest(path: string): Promise<unknown> {
  if (!supabaseConfigured()) throw new Error("[supabase] not configured");
  try {
    const body = await withRetry(
      async () => {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
          headers: {
            apikey: SUPABASE_KEY as string,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
          next: { revalidate: 300 },
        });
        if (!res.ok) {
          const message = `[supabase] HTTP ${res.status} ${res.statusText}`;
          if (isRetryableStatus(res.status)) throw new RetryableHttpError(res.status, message);
          throw new Error(message);
        }
        return res.json();
      },
      {
        onRetry: (attempt, err) =>
          console.warn(
            `[supabase] retry ${attempt} for ${path}: ${err instanceof Error ? err.message : err}`,
          ),
      },
    );
    rememberGood(path, body);
    return body;
  } catch (err) {
    const stale = recallGood(path);
    if (stale) {
      console.warn(
        `[supabase] SERVING LAST GOOD (${Math.round(stale.ageMs / 1000)}s old) for ${path}: ` +
          `${err instanceof Error ? err.message : err}`,
      );
      return stale.value;
    }
    throw err;
  }
}

function widthFtFrom(width?: string | null, context = ""): number | undefined {
  const w = parseInt(String(width || ""), 10);
  if (Number.isFinite(w) && w > 0) return w;
  const m = context.match(/\b(14|16|18|24|28|32)(\d{2})([hm])\d{2}/i);
  return m ? Number(m[1]) : undefined;
}

function toFloorPlan(r: FloorPlanRow): ApiFloorPlan {
  return {
    slug: String(r.slug),
    name: String(r.name || ""),
    title: String(r.title || ""),
    price: formatPrice(r.price),
    sqft: Number(r.sqft) || 0,
    beds: Number(r.beds) || 0,
    baths: Number(r.baths) || 0,
    image: imgUrl(r.banner_image),
    brand: String(r.brand || "Champion Homes"),
    homeType: String(r.home_type || ""),
    series: String(r.series || ""),
    widthFt: widthFtFrom(r.width, `${r.slug} ${r.title || ""} ${r.model_number || ""}`),
    ...(parseInt(String(r.length || ""), 10) > 0 ? { lengthFt: parseInt(String(r.length), 10) } : {}),
    ...(r.model_number ? { modelNumber: String(r.model_number) } : {}),
    // The list read carries the tour too: without it only the repo-published
    // plans (all Prime) looked like they had one, so the homepage's featured
    // set was four Prime homes and no Aspire card showed its 3D-tour badge.
    ...(r.virtual_tour ? { virtualTour: String(r.virtual_tour) } : {}),
    floorPlanImage: drawingFrom(r.floor_plan_images),
    ...(r.updated_at ? { updatedAt: String(r.updated_at) } : {}),
  };
}

// A "floorplan"-kind image wins; otherwise a gallery image named as a drawing;
// otherwise the first image whose name says nothing about a room (the legacy
// CMS banners, "legacy/dutch-aspire-1440h11065.webp", are Champion's floor-plan
// drawings under a bare model number). Until 2026-12-03 the second step matched
// every storage URL through the bucket name, which is how those drawings were
// found by accident, and how photos were found as "drawings" too.
function drawingFrom(images: FloorPlanRow["floor_plan_images"]): string {
  const sorted = [...(images || [])].sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
  const tagged = sorted.find((i) => String(i.kind || "").toLowerCase() === "floorplan");
  const urls = sorted.map((i) => imgUrl(i.path));
  return imgUrl(tagged?.path) || pickDrawing(urls) || urls.find((u) => u && isDrawingImage(u)) || "";
}

// Gallery order on a plan page: the card image, then every photo in the
// catalogue's order, then the drawings and sheets. Champion's drawings used to
// sit wherever their row was, so a plan with 40 photos could open its gallery
// on two floor-plan sheets.
function photosFirst(urls: string[]): string[] {
  return [...urls.filter((u) => !isDrawingImage(u)), ...urls.filter((u) => isDrawingImage(u))];
}

// The catalogue list read. One path string, shared by the list and the photo
// index below, so the second caller is answered from the same cached response.
const LIST_SELECT = [
  "slug", "name", "title", "price", "sqft", "beds", "baths",
  "home_type", "series", "brand", "model_number", "width", "length", "banner_image", "updated_at",
  "virtual_tour",
  "floor_plan_images(path,kind,sort_order)",
].join(",");
const LIST_PATH = `floor_plans?is_active=eq.true&order=sort_order.asc,created_at.desc&select=${LIST_SELECT}`;

/**
 * Every active plan's images, photos first (slug -> absolute-or-site URLs),
 * for the image sitemap. The card list carries only the card image and the
 * drawing, so before this the sitemap told Google about one image per home.
 * Empty on any failure: the sitemap then falls back to the card image.
 */
export async function getSupabasePlanImages(): Promise<Map<string, string[]>> {
  const out = new Map<string, string[]>();
  if (!supabaseConfigured()) return out;
  try {
    const rows = (await rest(LIST_PATH)) as FloorPlanRow[];
    for (const r of Array.isArray(rows) ? rows : []) {
      if (!r?.slug) continue;
      const sorted = [...(r.floor_plan_images || [])]
        .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
        .map((i) => imgUrl(i.path))
        .filter(Boolean);
      out.set(String(r.slug), [...new Set([imgUrl(r.banner_image), ...photosFirst(sorted)].filter(Boolean))]);
    }
  } catch (err) {
    console.error(`[supabase] plan image index failed: ${err instanceof Error ? err.message : err}`);
  }
  return out;
}

/** All active floor plans, mapped to the card shape the design uses. */
export async function getSupabaseFloorPlans(
  { throwOnFailure = false }: { throwOnFailure?: boolean } = {},
): Promise<ApiFloorPlan[]> {
  let rows: FloorPlanRow[];
  try {
    rows = (await rest(LIST_PATH)) as FloorPlanRow[];
  } catch (err) {
    // A caller that would rather know than be served a substitute — the
    // sitemap, which must not publish the repo copy's redirecting slugs as
    // the catalogue (src/lib/sitemap-catalogue.ts) — asks for the throw.
    if (throwOnFailure) throw err;
    // Otherwise never throw from here. The caller merges this list with the
    // repo-published catalogue (getApiFloorPlans in api-content.ts), so
    // returning [] serves the plans the repo already holds instead of
    // 500-ing the page.
    //
    // The original intent — rethrow so ISR keeps serving the last good page —
    // only helps where a good page is already cached. On a cold cache entry or
    // a fresh deploy there is nothing to keep and the request 500s. Between
    // 2026-09-02 and 09-04 that took the homepage down for 404 users while
    // Supabase answered 404 to every floor_plans query, and /floor-plans and
    // /design-your-home with it.
    console.error(
      `[supabase] floor_plans list DEGRADED (serving repo-published content): ${err instanceof Error ? err.message : err}`,
    );
    return [];
  }
  const plans = (Array.isArray(rows) ? rows : []).filter((r) => r?.slug).map(toFloorPlan);
  console.log(`[supabase] ${plans.length} active floor plans`);
  return plans;
}

/** One floor plan by slug, with full detail + gallery, from Supabase. */
export async function getSupabaseFloorPlanBySlug(slug: string): Promise<ApiFloorPlanDetail | null> {
  let rows: FloorPlanRow[];
  try {
    rows = (await rest(
      `floor_plans?slug=eq.${encodeURIComponent(slug)}&is_active=eq.true&limit=1` +
        `&select=*,floor_plan_images(path,kind,sort_order),floor_plan_documents(path,title,kind,sort_order)`,
    )) as FloorPlanRow[];
  } catch (err) {
    console.error(`[supabase] floor_plan get-details ${slug} failed: ${err instanceof Error ? err.message : err}`);
    // Unknown whether the slug exists — do not masquerade as 404 at runtime.
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
    throw err;
  }
  const r = (Array.isArray(rows) ? rows : [])[0];
  if (!r?.slug) return null;

  const base = toFloorPlan(r);
  const banner = imgUrl(r.banner_image);
  const images = [...(r.floor_plan_images || [])]
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
    .map((i) => imgUrl(i.path))
    .filter(Boolean);
  // Banner first, then the photos, then the drawings/sheets, deduped.
  const gallery = [...new Set([banner, ...photosFirst(images)].filter(Boolean))];
  // Every sales sheet / option sheet Champion publishes for the model (APB and
  // APF variants, L-101/L-102, LIT-1 colour sheets), imported from Box.
  const documents = [...(r.floor_plan_documents || [])]
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
    .map((d) => ({ title: String(d.title || d.path.split("/").pop() || "Floor plan sheet"), url: imgUrl(d.path) }))
    .filter((d) => d.url);

  return {
    ...base,
    description: String(r.description || ""),
    floorPlanHtml: String(r.floor_plan_html || ""),
    modelNumber: String(r.model_number || ""),
    length: String(r.length || ""),
    width: String(r.width || ""),
    series: base.series,
    brochureUrl: imgUrl(r.brochure_url),
    // The imported "…SALES.pdf" sheet is Champion's dimensioned floor-plan
    // sheet, which the detail page offers as the floor-plan PDF download.
    floorPlanUrl: imgUrl(r.brochure_url),
    virtualTour: String(r.virtual_tour || ""),
    videoUrl: String(r.video_url || ""),
    videoPublishedOn: String(r.video_published_on || ""),
    gallery,
    documents,
  };
}
