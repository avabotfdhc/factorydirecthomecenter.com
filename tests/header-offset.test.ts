// The header is `fixed`, so something in the flow has to hold its place.
// Until 2026-12-05 that was a margin on the sale bar plus pt-32 on every hero;
// once the heroes were shortened, a dismissed or ended sale put each page's
// heading behind the header (caught in review on PR #237). The spacer in
// Header.tsx is now the one offset, with or without a sale.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

test("the fixed header's space is held by a spacer that does not depend on the sale bar", () => {
  const header = read("src/components/Header.tsx");
  assert.match(header, /className="fixed top-0/, "the header is still fixed");
  const spacer = header.indexOf('height: "calc(4rem + 1px + env(safe-area-inset-top, 0px))"');
  assert.ok(spacer > 0, "Header.tsx renders the header-height spacer");
  assert.ok(spacer < header.indexOf("<AnnouncementBar"), "the spacer comes before the sale bar");
  const bar = read("src/components/AnnouncementBar.tsx");
  assert.ok(!/marginTop/.test(bar), "the sale bar carries no offset of its own (it would double the gap)");
});
