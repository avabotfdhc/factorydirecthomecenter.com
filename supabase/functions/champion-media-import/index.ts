// champion-media-import — copy the photos on Champion Homes' own model pages
// (championhomes.com/models/<page>) into the `floor-plans` storage bucket and
// attach them to the matching catalogue plans as gallery rows APPENDED after
// the plan's existing images.
//
// Kyle, 2026-12-09: "You should be able to find everything you need by going
// the the manufacturer website" — Champion's Fort Wayne home finder, whose
// model pages carry each home's photo shoot on Champion's Scene7 library.
//
// The caller names each Champion page and the plans it belongs to; this
// function never guesses a mapping:
//   { map: [{ page: "aspire-winston", slugs: ["aspire-winston-3272h32186", …],
//             match: ["3272h32186", "winston"] }], dry_run?: boolean }
//
// Rules (AGENTS.md, "Floor-plan photos follow the home…"):
//   - photos only: a file whose name says floor plan, elevation, rendering,
//     sheet ("Main_000…"), "main-image", "standard" or "-hr" is not a photo;
//   - the filename has to name the home: it must contain one of `match`
//     (the model code or the family name), so a "Similar homes" tile or a
//     sister model's shoot on the same page is never copied;
//   - a filename that names a different Champion model code is refused;
//   - only Champion's Scene7 host; every file is fetched at web size, checked
//     to be a real JPEG at least MIN_WIDTH px wide, like dealertide-media-import;
//   - never twice: a candidate whose normalised name matches a row the plan
//     already has (Box, DealerTide or an earlier run) is skipped. Names are a
//     weak test (Box's "living-room-1" and Champion's "living-room-1-1" can be
//     the same shot), so the 2026-12-10 map leaves out every plan that
//     already shows a full shoot and only fills plans with a handful or none;
//   - card images are left alone, except where `banner: true` is passed for a
//     map entry and the plan's card is still a drawing: then the first
//     exterior photo becomes the card image;
//   - dry_run reports every decision and writes nothing.
//
// Gate: the x-sync-key header, checked by dealertide_sync_key_ok() (same vault
// secret as the DealerTide functions). public.champion_media_import(payload)
// sends it from SQL.

import { createClient } from "npm:@supabase/supabase-js@2";

const PAGE_BASE = "https://www.championhomes.com/models/";
const IMAGE_HOST = "s7d9.scene7.com";
const MIN_WIDTH = 1000;
const MIN_BYTES = 30_000;
const WIDTH = 1800;
const FETCH_POOL = 4;
const BUDGET_MS = 120_000;
const BUCKET = "floor-plans";
const CODE_RE = /\d{4}[HMC]\d{2}[0-9A-Z]{3,4}/gi;
const NOT_PHOTO =
  /floor-?plan|elevation|render|sketch|drawing|layout|main[_-]?0\d|main-?im|(^|[-_ ])main([-_ ]|$)|0000s|standard|(^|[-_ ])hr\d*([-_ ]|$)|logo|badge|icon|teaser|calculator/i;

type Row = Record<string, unknown>;
type MapEntry = { page: string; slugs: string[]; match: string[]; banner?: boolean };
type Plan = { id: string; slug: string; series: string; name: string; model_number: string; banner_image: string | null };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function pool<T, R>(items: T[], n: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx]);
      }
    }),
  );
  return out;
}

/** Width and height out of a JPEG's SOF marker, or null. */
function jpegSize(b: Uint8Array): { width: number; height: number } | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const marker = b[i + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    const len = (b[i + 2] << 8) | b[i + 3];
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) return { height: (b[i + 5] << 8) | b[i + 6], width: (b[i + 7] << 8) | b[i + 8] };
    if (marker === 0xda) break;
    i += 2 + len;
  }
  return null;
}

/** Scene7 asset name, decoded. */
function assetName(url: string): string {
  let path = new URL(url).pathname;
  try { path = decodeURIComponent(path); } catch { /* keep */ }
  return path.slice(path.lastIndexOf("/") + 1);
}

/** Safe storage stem from Champion's asset name. */
function stem(name: string): string {
  return name.toLowerCase().replace(/\.(jpe?g|png|webp)$/, "").replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "photo";
}

/** Dedupe key: no plant prefix, brand word, model code, family name or punctuation. */
function norm(name: string, family: string): string {
  let s = name.toLowerCase().replace(/\.(jpe?g|png|webp)$/, "");
  s = s.replace(/^\d{3}[-_ ]/, "").replace(CODE_RE, " ");
  s = s.replace(/\b(aspire|prime|paramount|dutch|champion|genesis)\b/g, " ");
  if (family) s = s.split(family).join(" ");
  return s.replace(/[^a-z0-9]/g, "");
}

/** Every Scene7 image on a Champion model page, in page order, without size params. */
function pageImages(html: string): string[] {
  const out: string[] = [];
  const re = /https:\/\/s7d9\.scene7\.com\/is\/image\/championhomes\/[^"'\s?)<>,]+/g;
  for (const m of html.matchAll(re)) {
    const u = m[0].replace(/&amp;/g, "&");
    if (!out.includes(u)) out.push(u);
  }
  return out;
}

Deno.serve(async (req) => {
  const started = Date.now();
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const { data: allowed } = await db.rpc("dealertide_sync_key_ok", { k: req.headers.get("x-sync-key") ?? "" });
  if (allowed !== true) return json({ error: "forbidden" }, 403);

  const body = (await req.json().catch(() => ({}))) as Row;
  const map = (Array.isArray(body.map) ? body.map : []) as MapEntry[];
  if (map.length === 0) return json({ ok: false, error: "body.map is required" }, 400);
  const dryRun = body.dry_run !== false; // writes only when dry_run is explicitly false
  const report: Row[] = [];
  const totals = { photos: 0, skipped: 0, banners: 0 };

  for (const entry of map) {
    if (Date.now() - started > BUDGET_MS) { report.push({ page: entry.page, error: "out of time" }); continue; }
    if (!/^[a-z0-9-]+$/.test(String(entry.page))) { report.push({ page: entry.page, error: "bad page name" }); continue; }
    const match = (entry.match ?? []).map((m) => String(m).toLowerCase()).filter(Boolean);
    let html = "";
    try {
      const res = await fetch(PAGE_BASE + entry.page, { signal: AbortSignal.timeout(20_000), headers: { "user-agent": "Mozilla/5.0" } });
      if (!res.ok) { report.push({ page: entry.page, error: `page HTTP ${res.status}` }); continue; }
      html = await res.text();
    } catch (err) {
      report.push({ page: entry.page, error: `page fetch: ${err instanceof Error ? err.message : String(err)}` });
      continue;
    }

    // Which images on the page are photos of this home.
    const photos: string[] = [];
    const refused: Record<string, string[]> = {};
    const refuse = (why: string, name: string) => { (refused[why] ??= []).push(name); };
    for (const url of pageImages(html)) {
      const name = assetName(url);
      const low = name.toLowerCase();
      if (NOT_PHOTO.test(low)) { refuse("not a photo", name); continue; }
      if (!match.some((m) => low.replace(/[^a-z0-9]/g, "").includes(m.replace(/[^a-z0-9]/g, "")))) { refuse("does not name this home", name); continue; }
      const codes = (name.match(CODE_RE) ?? []).map((c) => c.toUpperCase());
      const own = match.filter((m) => /^\d{4}[hmc]/i.test(m)).map((m) => m.toUpperCase());
      const twinOf = (c: string) => (c[4] === "H" ? c.slice(0, 4) + "M" + c.slice(5) : c[4] === "M" ? c.slice(0, 4) + "H" + c.slice(5) : c);
      if (own.length && codes.some((c) => !own.includes(c) && !own.includes(twinOf(c)))) { refuse("names another model", name); continue; }
      photos.push(url);
    }

    // Fetch each once (shared by every plan of the entry).
    const fetched = await pool(photos, FETCH_POOL, async (url) => {
      const u = new URL(url);
      if (u.host !== IMAGE_HOST) return { url, why: `host ${u.host}` };
      u.searchParams.set("wid", String(WIDTH));
      u.searchParams.set("fmt", "jpeg");
      u.searchParams.set("qlt", "85");
      try {
        const res = await fetch(u.toString(), { signal: AbortSignal.timeout(20_000) });
        if (!res.ok) return { url, why: `HTTP ${res.status}` };
        const bytes = new Uint8Array(await res.arrayBuffer());
        const size = jpegSize(bytes);
        if (!size) return { url, why: "not a JPEG" };
        if (size.width < MIN_WIDTH || bytes.length < MIN_BYTES) return { url, why: `too small (${size.width}×${size.height})` };
        return { url, bytes, size };
      } catch (err) {
        return { url, why: `fetch: ${err instanceof Error ? err.message : String(err)}` };
      }
    });

    const { data: plans } = await db
      .from("floor_plans")
      .select("id,slug,series,name,model_number,banner_image")
      .in("slug", entry.slugs ?? [])
      .eq("is_active", true);
    const planRows = (plans ?? []) as Plan[];
    const missing = (entry.slugs ?? []).filter((s) => !planRows.some((p) => p.slug === s));

    for (const plan of planRows) {
      const family = String(plan.name ?? "").toLowerCase().replace(/^(the|prime|aspire)\s+/, "").split(/\s+/)[0] ?? "";
      const { data: existing } = await db.from("floor_plan_images").select("path,sort_order").eq("floor_plan_id", plan.id);
      const have = new Set((existing ?? []).map((r) => String(r.path)));
      const haveNorm = new Set((existing ?? []).map((r) => norm(String(r.path).split("/").pop() ?? "", family)));
      let nextSort = Math.max(-1, ...(existing ?? []).map((r) => Number(r.sort_order) || 0)) + 1;
      const model = String(plan.model_number).toUpperCase();
      const series = String(plan.series).toLowerCase();
      const added: string[] = [];
      const skipped: Record<string, string[]> = {};
      const skip = (why: string, n: string) => { (skipped[why] ??= []).push(n); totals.skipped++; };
      let banner = plan.banner_image;
      const bannerIsDrawing = !banner || /floor-?plan|\/previews\/|render|elevation|legacy\//i.test(String(banner));

      for (const f of fetched) {
        const name = assetName(f.url);
        if (!("bytes" in f) || !f.bytes) { skip(String(f.why), name); continue; }
        const key = `${series}/${model}/photos/champion/${stem(name)}.jpg`;
        const n = norm(name, family);
        if (have.has(key)) { skip("already attached", name); continue; }
        if (n && haveNorm.has(n)) { skip("same photo already in gallery", name); continue; }
        if (!dryRun) {
          const up = await db.storage.from(BUCKET).upload(key, f.bytes, { contentType: "image/jpeg", upsert: true });
          if (up.error) { skip(`upload: ${up.error.message}`, name); continue; }
          const ins = await db.from("floor_plan_images").insert({ floor_plan_id: plan.id, path: key, kind: "gallery", sort_order: nextSort });
          if (ins.error) { skip(`insert: ${ins.error.message}`, name); continue; }
        }
        have.add(key);
        if (n) haveNorm.add(n);
        added.push(key);
        nextSort++;
        totals.photos++;
        if (entry.banner && bannerIsDrawing && banner === plan.banner_image && /exterior/i.test(name)) {
          if (!dryRun) {
            const upd = await db.from("floor_plans").update({ banner_image: key, updated_at: new Date().toISOString() }).eq("id", plan.id);
            if (upd.error) skip(`banner: ${upd.error.message}`, name);
          }
          banner = key;
          totals.banners++;
        }
      }
      report.push({ page: entry.page, slug: plan.slug, added: added.length, files: added, skipped, banner: banner !== plan.banner_image ? banner : undefined });
    }
    report.push({ page: entry.page, page_photos: photos.length, refused, missing_plans: missing.length ? missing : undefined });
  }
  return json({ ok: true, dry_run: dryRun, totals, report, elapsed_ms: Date.now() - started });
});
