// Floor-plan photos: which images are drawings, which are photos, and how the
// gallery, card and structured data treat each (2026-12-03).
//
// Kyle asked for the photos back on every floor plan Champion has photos of.
// Two things had hidden them:
//   1. Champion's photo shoots sat on the retired Paramount rows, not on the
//      Aspire pages those URLs now redirect to. That is data, restored by
//      supabase/migrations/20261203_restore_floor_plan_photos.sql.
//   2. The drawing detector tested the whole image URL, and the storage bucket
//      is named "floor-plans", so every stored PHOTO counted as a drawing.
// These tests pin the code half.
//
//   npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isDrawingImage, planImageAlt, planSizeLabel } from "../src/lib/image-alt";
import { pickDrawing } from "../src/lib/api-content";

const BUCKET = "https://mvetqzhjszlullttfkwa.supabase.co/storage/v1/object/public/floor-plans/";

test("a stored photo is not a drawing just because the bucket is called floor-plans", () => {
  const photo = `${BUCKET}paramount/1676H32107/photos/112-paramount-westbrook-kitchen-1.jpg`;
  const sheet = `${BUCKET}aspire/1636C11CHC1/previews/112AP-1636C11CHC1-SALES.jpg`;
  const drawing = `${BUCKET}aspire/2456H32160/plans/dealertide/main-_0000s_0002_2452h32160-floor-plan.png`;
  assert.equal(pickDrawing([photo]), "", "a photo was picked as the drawing");
  assert.equal(pickDrawing([photo, sheet]), sheet);
  assert.equal(pickDrawing([photo, drawing]), drawing);
  assert.equal(pickDrawing(["/images/paramount/1440h11065-opt2.webp"]), "/images/paramount/1440h11065-opt2.webp");
});

test("isDrawingImage: rooms and exteriors are photos; sheets and bare model numbers are drawn whole", () => {
  for (const photo of [
    `${BUCKET}paramount/1668H22259/photos/112-paramount-1668h22259-exterior-1.jpg`,
    `${BUCKET}aspire/1666H22091/photos/dealertide/112-aspire-091-elevation.jpg`,
    `${BUCKET}prime/2856H42P01/photos/Prime_2856H42P01_LR.jpg`.replace("_LR", "-exterior-rendering"),
    "/images/paramount/silverton-exterior.webp",
    "/fp/aspire/2864H32047/photos/dealertide/112-aspire-2860h32047-kitchen-staged.jpg",
  ]) assert.equal(isDrawingImage(photo), false, photo);
  for (const drawing of [
    `${BUCKET}aspire/3268H32052/previews/112APB-3268H32052-SALES.jpg`,
    `${BUCKET}legacy/dutch-aspire-1440h11065.webp`,
    "/images/paramount/1668h22259.webp", // Champion's drawing under a bare model number
    "/images/prime/crest-floorplan.webp",
    "/images/paramount/1440h11065-opt2.webp",
  ]) assert.equal(isDrawingImage(drawing), true, drawing);
  assert.equal(isDrawingImage(""), false);
});

test("alt text can carry the footprint, once", () => {
  assert.equal(planSizeLabel("16", "76'"), "16×76");
  assert.equal(planSizeLabel("", "76"), "");
  assert.equal(
    planImageAlt("/x/112-paramount-westbrook-kitchen-1.jpg", "Westbrook", "Single Wide", 2, 40, "16×76"),
    "Westbrook 16×76 single wide home — kitchen (photo 3 of 40)",
  );
  // A code-named plan whose name already holds the size is not told it twice.
  assert.equal(planImageAlt("/x/exterior.jpg", "Plan 16×76", "Single Wide", 0, 1, "16×76"), "Plan 16×76 single wide home — exterior");
  // Without a size the old wording is unchanged.
  assert.equal(planImageAlt("/x/kitchen.jpg", "Lincoln", "Multi-Section", 0, 2), "Lincoln multi-section home — kitchen (photo 1 of 2)");
});

test("the restore migration only moves photos, never a drawing or a document, and is idempotent", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261203_restore_floor_plan_photos.sql", import.meta.url), "utf8");
  const rows = [...sql.matchAll(/^\s*\('([^']+)', '([^']+)', '(gallery|rendering)', (\d+)\)/gm)];
  assert.ok(rows.length > 500, `expected the restored photo sets, found ${rows.length} rows`);
  for (const [, slug, path] of rows) {
    assert.match(slug, /^(aspire|prime)-/, `${slug}: only live series receive photos`);
    assert.match(path, /^(paramount|aspire|prime)\/[^/]+\/photos\//, `${path}: not a stored photo`);
    assert.doesNotMatch(path, /floor-?plan|-opt\d|sales|lit-?1|\.pdf$/i, `${path}: a drawing or document`);
    assert.equal(isDrawingImage(path), false, `${path}: names no room, so it would be drawn as a sheet`);
    // Same physical home: the model in the filename (when it has one) matches the plan's slug, H/M twin allowed.
    const fileModel = path.split("/").pop()!.match(/(\d{4})[hm](\d{2}[0-9a-z]{3}|\d{2}p\d{2})/i);
    const slugModel = slug.match(/(\d{4})[hm](\d{2}[0-9a-z]{3})$/i);
    if (fileModel && slugModel) {
      assert.equal(`${fileModel[1]}${fileModel[2]}`.toLowerCase(), `${slugModel[1]}${slugModel[2]}`.toLowerCase(), `${path} -> ${slug}`);
    }
  }
  assert.match(sql, /where not exists \(/, "inserts must skip rows already present");
  for (const m of sql.matchAll(/^update public\.floor_plans set banner_image = '([^']+)'.* where slug = '[^']+' and banner_image = '[^']*';$/gm)) {
    assert.equal(isDrawingImage(m[1]), false, `${m[1]}: a banner must be a photo`);
  }
  assert.equal(
    (sql.match(/^update public\.floor_plans/gm) || []).length,
    (sql.match(/^update public\.floor_plans .* and banner_image = /gm) || []).length,
    "every banner update is guarded by the old value",
  );
});

test("plan pages: drawings are never cropped, and a big shoot does not render every thumbnail", () => {
  const page = readFileSync(new URL("../src/app/floor-plans/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(page, /isDrawingImage\(plan\.image\)/);
  assert.match(page, /initialCount=\{\d+\}/);
  const card = readFileSync(new URL("../src/components/FloorPlanCard.tsx", import.meta.url), "utf8");
  assert.match(card, /isDrawingImage\(p\.image\)/);
  assert.doesNotMatch(card, /p\.image === p\.floorPlanImage/);
});
