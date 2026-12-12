<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Deployment & env vars

**Hosting:** PRODUCTION is Vercel project `factorydirecthomescenter` (team `kyle-dudgeons-projects`) — it holds the custom domains. Live at https://factorydirecthomescenter.com (primary; www 308s to apex — verified 2026-08-12). A second Vercel project `factorydirecthomescenter-com` (team `avabotfdhcs-projects`) also builds every push but serves no custom domain; its checks occasionally fail transiently — that does not block the public site. Auto-deploys on push to `main`. Netlify is DISABLED (2026-08-18, at Kyle's request — Vercel + GitHub only): `netlify.toml` at the repo root sets `ignore = "exit 0"`, which cancels every Netlify build so the `fdhc-ava` site produces no deploys or PR previews. Do not re-enable it or deploy to Netlify. (A full disconnect also requires unlinking the repo in the Netlify dashboard.)

**Env vars are managed only on Vercel** — never write `.env.local` in this repo. `.vercelignore` excludes all `.env*` files from Vercel uploads, so a local `.env.local` with stale or placeholder values will NOT reach production, but it WILL break `npm run dev` if you put empty/placeholder values in it. If you need production env vars locally for debugging, use `vercel env pull .vercel/.env.production.local --environment=production --yes` (writes outside the project root) or `vercel env run -- npm run dev` (no file written).

**Tracking: what is actually running** (verified against production 2026-09-28 —
the previous version of this list said all four were "set via `vercel env add`",
and none of the four env vars is set):
- **Google Analytics 4 — working**, from the ID committed as the default in
  `src/lib/analytics.tsx` (`G-6PMB9SZX4H`). `NEXT_PUBLIC_GA_MEASUREMENT_ID` overrides it.
- **Microsoft Clarity — working**, same way (`tjh2nfoq85`).
  `NEXT_PUBLIC_CLARITY_PROJECT_ID` overrides it.
- **Google Tag Manager — NOT running.** `NEXT_PUBLIC_GTM_ID` is unset and defaults
  to `""`, so the script never loads. GA4 runs directly, so GTM is optional.
- **Meta Pixel — running since 2026-10-18**, the same way as GA4 and Clarity: the
  ID from Kyle's Meta Events Manager install email (`663450999458638`) is the
  committed default in `src/lib/analytics.tsx`; `NEXT_PUBLIC_FB_PIXEL_ID`
  overrides it. The bootstrap fires `PageView` only. The earlier version also
  fired `InitiateCheckout` on every page view and sent the showroom's own
  city/zip as every visitor's advanced-matching data; both are gone, and
  `tests/analytics.test.ts` fails if a conversion event comes back into the
  bootstrap. `Lead` / `Contact` fire from `trackLeadFormSubmit()` on a real
  submission.

A GA4 or Clarity ID is a PUBLIC value that ships in the page source, which is why
those two are deliberately committed rather than left to env vars; keys and
secrets never are. `docs/vercel-env-setup.md` lists every variable, what is
missing, and how to add it.

**Do not conclude tracking is broken by reading the HTML.** `AnalyticsProvider`
returns `null` until BOTH gates pass — the visitor has accepted cookies
(`useTrackingAllowed`) and has interacted with the page (`useDeferUntilInteraction`,
which defers the scripts for speed). A `curl` or a view-source before accepting
the banner shows zero tracking scripts on a perfectly healthy site. That inference
was made and reported as an outage on 2026-09-28; the actual check is a browser —
accept the banner, click and scroll, then confirm requests to
`googletagmanager.com/gtag/js` and `clarity.ms/tag/…`. `GET /api/health` reports
only whether the *env vars* are set, which for these two is `false` by design.

**Feature env vars** (also Vercel-only):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — the Supabase project holding the catalogue, `/admin`, the `leads` table and `/api/search`. **Production is wired to project `mvetqzhjszlullttfkwa` (dashboard name "supabase-purple-queen")** — verified via `/api/health` on 2026-09-09. The project named "FDHC Site" (`wmkidrlcwncrskyzynsn`) holds the original copy of the same schema and catalogue (172 plans, 504 images, 15 literature rows) but the site does not read from it; treat it as a backup until the env vars are switched, and apply schema changes to the wired project first. Without the URL + anon key the site serves the repo-published catalogue and search falls back to it.
- `GET /api/health` reports (booleans only) which of the vars below are set and the Supabase host with a live `floor_plans` probe. Env var changes on Vercel only reach deployments created after the change — redeploy, then read `/api/health`.
- `LEAD_WEBHOOK_SECRET` (+ optional `LEAD_ALERT_EMAIL_TO`, default sales@) — Supabase Database Webhook on `leads` INSERT posts to `/api/webhooks/new-lead` with header `x-webhook-secret`; the route emails the lead via Resend.
- `ANTHROPIC_API_KEY` (optional `ANTHROPIC_CHAT_MODEL`, default `claude-haiku-5-5`; `ANTHROPIC_BASE_URL` only for the local mock) — powers Ava (`/api/chat`). `OPENAI_API_KEY` (optional `OPENAI_CHAT_MODEL`, default `gpt-4o-mini`; `OPENAI_BASE_URL` for the mock) is the fallback, used only when the Anthropic key is unset. Neither set → the chat widget uses its scripted replies. See "Ava" below.
- `RESEND_API_KEY`, `LEAD_EMAIL_TO`, `GOOGLE_SHEETS_ID`, `GOOGLE_SERVICE_ACCOUNT_KEY`, DealerTide keys — lead fan-out channels in `/api/leads`; each is skipped when unset. When `RESEND_API_KEY` is set the route also emails `LEAD_EMAIL_TO` whenever DealerTide rejects a lead, skips it as a duplicate (202), or the Supabase copy fails.
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_MESSAGING_SERVICE_SID` (or `TWILIO_FROM_NUMBER`), plus optional `DESIGN_COPY_FROM` — the Home Designer's emailed/texted design copy (see "Design Your Home: full screen and the buyer's copy"). Email uses `RESEND_API_KEY`. `/api/health` → `configured.resend` / `configured.twilio`.
- `LEGACY_CMS_LEADS=1` — re-enables the legacy CMS enquiry channel in `/api/leads`. Off by default since 2026-09-11: that API has answered 5xx since 2026-08-29 and `/admin` reads leads from Supabase.
- `/api/leads` drops submissions with the hidden `website` honeypot filled or submitted under 2.5s after the form mounted (`src/lib/anti-spam.ts`, `src/lib/use-anti-spam.tsx`), answering 200 so bots learn nothing. Platform-level rate limiting is a Vercel Firewall rule, not code.

`npm test` runs `tests/*.test.ts` (node:test via tsx) against a scripted mock of DealerTide's `POST /leads`; `.github/workflows/test.yml` runs it plus `tsc --noEmit` on every PR.

Adding a new tracking platform: scaffold the component in `src/lib/analytics.tsx`, reference it from `AnalyticsProvider`, then `vercel env add NEW_VAR production` and redeploy. Do NOT commit IDs into source.

# Coordinating with other Ava sessions

Multiple Ava sessions can run in parallel (Telegram-triggered, cron jobs, manual). They share this working tree. If you're about to do something race-prone (edit `.env.local`, run `npm run build`, modify `src/lib/pages.ts` while another session is adding pages), check `ps aux | grep claude` first. A prior session wrote a partial `.env.local` on 2026-04-11 and silently broke tracking on production for an hour — that's the kind of thing `.vercelignore` now prevents but coordination would prevent sooner.

# DealerTide inventory is staged, never imported straight into the catalogue

DealerTide's public inventory feed (241 homes linked to Champion models, Oct 2026) is
pulled by the Supabase edge function `dealertide-sync` into the private table
`dealertide_inventory`, and `dealertide_catalogue_match` lines each home up against
`floor_plans` by Champion model code (Prime also by plan name). Kyle's rule
(2026-10-09): add to the current catalogue **without duplicates or disturbing it**,
and check photos and floor plans against what we already have first. So nothing writes
to `floor_plans` / `floor_plan_images` from the feed until that comparison has been
reviewed; a model already in the catalogue never gets a second page, and a
Paramount-only model stays retired. The token is the Supabase secret
`DEALERTIDE_INVENTORY_TOKEN`; start a sync with `select public.dealertide_sync_start()`.
**That secret was never set** (measured 2026-10-18: the function answered
"DEALERTIDE_INVENTORY_TOKEN is not set" and the staging table was empty), because
Kyle keeps every key on Vercel and this session cannot read Vercel env vars to
move it. So the same sync also runs on the site: `POST /api/dealertide/sync`
(`src/lib/dealertide-inventory-sync.ts`) reads `DEALERTIDE_INVENTORY_TOKEN` or the
`token=` inside `DEALERTIDE_FEED_URL` from Vercel, writes the same tables with
the service role, and is gated by the same vault `x-sync-key`; start it with
`select public.dealertide_sync_start_site()`. `/api/health` →
`configured.dealerTideInventoryToken` says whether the site has a token.
`tests/dealertide-inventory-sync.test.ts` runs the whole sync against fakes.
The token turned out to be on Vercel as `Dealertide_Inventory_Key` (mixed case; the
lookup is case-insensitive since 2026-10-18), and the Meta feed URL as
`DEALERTIDE_FEED_UR`, last letter missing, which is why `dealertide-feed.ts` never saw
it. The feed's Champion code is its `identifier` field; the first sync (242 homes, all
available to order) matched 169 homes to 167 catalogue plans, 0 new models.
**Step 2 is done:** edge function `dealertide-media-import` (v4) maps every feed image to
its plans by the Champion code in the **filename** (plus the H/M twin), the record's code,
or the family name, fetches each at 1800px, checks type and pixel size, appends `gallery`
rows (drawings as `floorplan` rows, by code only) and skips anything the plan already has
by normalised name. `select public.dealertide_media_import('{"all":true}')` walks every
plan under a budget and returns `next`. The full import ran 2026-10-18: 882 photos and 91
drawings onto 144 plans, 5 card images promoted over rendered sheets, 0 new pages; a dry
run now reports nothing left. Unresolved by design: Genesis Little Sky / Emerald Sky (no
such series in the catalogue — Kyle's call) and the family-level records' drawings (no
code). Details and the step-2 rules: `docs/dealertide-inventory-sync.md`. Also from the
feed that day: a page for `1672H32184`, Champion's names for three code-named Prime
plans (Ballard, Bardstown, Somerset) read from its drawing filenames, and Matterport
tours on 17 plans. The feed has no video URLs — `has_video` rows carry only the tour.

# Plan videos come from DealerTide's detail record, and the schema waits for a date

The list feed only flags `has_video` (nine homes); the detail record
(`GET /public/inventory/{numeric id}`, wrapped under `vehicle`) carries
`video_url`, which the sync route's probe reads with
`select public.dealertide_sync_start_site('{"detail_id":"385","media":true}')`.
All nine are Champion's own YouTube videos. Seven are on their plans in
`floor_plans.video_url` (The Grand, Vertex, Timberlake H/M, Silverton ×4,
1676H32090, which has no modular twin — the last by the video's own title, not the listing's photos,
which carry 1672H32090); the plan page embeds it privacy-enhanced
(`PlanVideo`). **Two were deliberately left off**: their YouTube titles carry a
dollar figure ("This home starts at 88K!", "Starting at $162,000"), which the
embed would display on our page against the no-dollar-figure rule, and they are
Champion's national prices, not ours. The Genesis Little Sky / Emerald Sky
videos have no catalogue plan.

**The VideoObject in the page graph is emitted only when
`floor_plans.video_published_on` is set.** Google requires `uploadDate` on every
VideoObject, YouTube's watch page answers a bot check from the database's
network and its channel RSS holds only the latest fifteen videos, so the dates
are unknown and an invented one would be a fabricated date (the same rule as
`foundingDay`). Read each date off the YouTube page and set the column; the node
publishes on the next render. `src/lib/plan-video.ts` reads the id out of any
YouTube URL shape; `tests/plan-schema.test.ts` holds the date gate and
`tests/plan-video.test.ts` the URL shapes. The homepage's `HOME_VIDEO`
(`src/lib/home-video.ts`) is still empty; any of the five would do, and that
choice is Kyle's.

# Catalogue media from Champion's Box library

Champion shares its literature and photo library through two Box folders (Topeka IN, Decatur IN). On 2026-09-09 every 2026 sales sheet (APB/APF, L-101/L-102, LIT-1), WEB-size photo set and literature PDF was copied into the `floor-plans` storage bucket and attached in the CMS (`floor_plan_documents`, `floor_plan_images`, `literature`), without downloads:
- `public/seed/box-import-manifest.json` — Box file ids and target storage paths (`<series>/<MODEL>/plans/…`, `…/photos/…`, `literature/…`). The folder **share tokens are not in the repo**.
- Supabase edge function `box-import` (project `mvetqzhjszlullttfkwa`) v4 fetched each file from Box's shared-link download URL and wrote it to storage; it is parked as a 410 stub. Redeploy v4 and POST `{ tokens: {T,D}, manifestUrl, offset, limit }` (via `pg_net` from SQL) to re-run.
- Storage paths carry series + model, so `floor_plan_documents` / `floor_plan_images` rows can be regenerated from `storage.objects` with the SQL pattern in this session's history (join on `lower(series)` and `upper(model_number)`).
- Box download URL for a file inside a shared folder: `https://app.box.com/index.php?rm=box_download_shared_file&shared_name=<token>&file_id=f_<id>`.

# Card images rendered from sales sheets

Plans that Champion has no photo or rendering for (the 32'-wide Aspire/Paramount twins, a few Prime singles) get their card image from page 1 of their sales sheet. `scripts/render-sheet-previews.mjs` runs as `postbuild` on every Vercel build (production env vars are present there): it finds active plans with no `banner_image` and no `floor_plan_images`, renders the APB/APF/LIT sheet with pdf.js + `@napi-rs/canvas` (1600px JPEG), uploads it to `<series>/<MODEL>/previews/<sheet>.jpg` in the `floor-plans` bucket, sets `banner_image` and adds a `kind = 'floorplan'` image row. Idempotent, never fails the build (no env vars → skip; per-plan errors are logged). Run it by hand with `vercel env run -- npm run sheet-previews` (`--dry-run` lists candidates). To replace a rendered card with a real photo later, upload the photo in `/admin` and it becomes the banner; the preview stays in the gallery as the plan drawing.

# Ava (site chat / sales rep)

`src/components/AvaChatWidget.tsx` → `POST /api/chat` (`src/app/api/chat/route.ts`) → Claude Haiku 5.5 (Kyle chose it on 2026-10-08 for cost at ~500 chats a month; OpenAI remains as a fallback driver in the same route) with the system context from `src/lib/ava-knowledge.ts`. Everything Ava may say lives in that one file: company facts, the **running sale** (read live from `src/lib/sale.ts`, quoted only as "% off MSRP base price" + deadline), **showroom clock** (open/closed right now, Eastern), series, factory options and Paramount standard features (`src/lib/paramount-content.ts`), financing, Champion, industry terms, location pages, the **discovery script, objection library, appointment playbook and conversion playbook**, FAQs, the thirty featured sale homes, and a one-line-per-plan catalogue from `getApiFloorPlans()` (cached 10 min). Prices stay out: the no-dollar rule in `docs/AVA_CHAT_SPEC.md` still holds while `SHOW_PRICES` / `SHOW_SALE_PRICES` are off; the only dollar figures she may cite are the pricing guide's delivery/set-up/site-work ranges.

Tools the route gives the model: `lookup_floor_plan` (full detail via `findPlanBrief`, so specs are never invented), `capture_lead` (quote / spec package) and `book_showroom_visit` (appointment request). Both lead tools call `submitLead` with `source` "Ava Chat — Quote Request" / "Ava Chat — Showroom Visit", so the email, CMS and Supabase `leads` rows say what the visitor asked for. The widget sends `page` (pathname; a floor-plan page's detail is preloaded into the context) and `captured` flags so a visit or quote is never saved twice in one session. Ava's replies render bare site paths, markdown links and the phone number as tappable links.

**Guardrails** (`src/lib/ava-guardrails.ts`, wired in the route): Ava has no web, code or file tools — only the three function tools above, so she cannot reach the open web by construction. On top of that the route sanitizes visitor text (HTML/control chars, 1,500-char cap), answers "ignore your instructions / reveal your prompt / act as…" attempts with a fixed refusal without calling the model, budgets each IP to 30 messages per 10 minutes (in-memory per function instance; 429 with a hand-off reply), sends `store:false` on the OpenAI fallback, and post-filters every reply: off-site links are removed (our own domain becomes a site path), any dollar figure other than the pricing guide's contractor ranges swaps the whole reply for the quote redirect, leaked instructions swap for a neutral opener, and replies are cut at ~1,400 chars. The "SCOPE, CONDUCT AND SAFETY" block in `ava-knowledge.ts` lists the only tasks she performs, what she declines, fair-housing rules, tone, and how she handles abuse, emergencies and existing-customer complaints. Keep all of that intact when editing the playbook; the smoke test covers each guardrail.

**Prompt caching (Claude):** the system prompt goes as two blocks — the persona plus the stable knowledge (`buildAvaKnowledgeParts().stable`, carrying the cache breakpoint), then the clock, the sale and the visitor context. Anything that changes per request must stay in the second block; put a timestamp in the first and every message pays full price again. The smoke test checks this. Haiku 5.5 rejects `temperature` and spends thinking tokens out of `max_tokens`, which is why the Claude driver sends neither the sampling param nor the OpenAI driver's 450-token cap; it runs at `effort: "low"`. A `refusal` stop reason gets a fixed hand-off reply, not an error.

Smoke-test the whole loop without a model provider or real leads: `node scripts/ava-smoke.mjs --spawn` (mock Anthropic Messages API + mock CMS on :4545, dev server on :3100); add `--provider=openai` to test the fallback. Editing the playbook = editing the string constants in `ava-knowledge.ts`; keep the "never a dollar figure" rules intact and rerun the smoke test.

# Admin sign-in (Supabase Auth)

`/admin` signs in with Supabase Auth email + password on the catalogue project; the GoTrue REST endpoints are called directly from `src/lib/admin-auth.ts` (no client library). Only users whose `app_metadata.role` is `"admin"` are accepted — set it in SQL (`update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = …`), never from the client. The access token (1 h) and refresh token (30 d) live in httpOnly cookies; `src/proxy.ts` sends an expired session through `/api/admin/refresh`, which mints new cookies and returns to the page. Dashboard and Leads read the `leads` and `floor_plans` tables with the service role (`src/lib/admin-data.ts`). Adding an admin: create the user in the Supabase dashboard (Authentication → Users, "auto confirm"), then set the role as above.

# AWS is retired

As of 2026-09-11 nothing on the site depends on AWS. The Express/MySQL CMS on EC2 (`api.factorydirecthomescenter.com`, repo `kmdudgeon/fdhc-next-backend`) and the S3 bucket `factory-direct-homescenter` are no longer called: admin login is Supabase Auth, leads go to the `leads` table (plus Resend / DealerTide / Sheets when configured), the blog is repo-authored (`src/lib/local-posts.ts`), and the floor-plan catalogue is Supabase + the repo data files. `scripts/migrate-legacy-media.mjs` (postbuild, idempotent) copied every S3 photo into the `floor-plans` bucket under `legacy/` as WebP and recorded the map in `public.media_migrations`; rows and repo data files point at the copies. Do not add `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_S3_URL` or an S3 `remotePatterns` entry back.

# SEO: one business entity, per-plan content, honest sitemap dates

- `src/lib/business.ts` is the single source of the dealership's identity for structured data (name, address, phone, `sales@` email, map pin, hours). **One** generator publishes the node — `LocalBusinessSchema` in `src/components/JsonLd.tsx`, rendered by the root layout on every page — so every page describes the same `#business` entity. Change the pin or hours there only. `structuredData.localBusiness()` used to be a second generator for the location pages to spread; it is gone, because spreading it gave twenty pages a second full copy of the node (see "Semrush 2026-10-09" below). A page that wants to narrow `areaServed`/`serviceArea` to its own city calls `businessAreaRef()`, which patches the canonical node instead of restating it; identity fields are never overridden (a per-city `hasMap` used to give Google three different maps for one business).
- Floor-plan detail pages generate their editorial body from `src/lib/plan-content.ts` (`buildPlanNarrative`): plan-specific sections (size, HUD vs IRC construction and what it means for the site, plant and delivery, series, options), the HUD/modular twin and same-box-other-series callouts, four comparable homes, guide and delivery-area links, and six plan-specific FAQs (which feed the FAQPage schema). This exists because all 400 CMS plans had empty `description`/`floor_plan_html` on 2026-09-11, so every page was one templated sentence plus the six homepage FAQs. Hand-written copy entered in `/admin` renders above the generated narrative — write it for the featured sale homes first. Keep the no-dollar-figure rule in that file.
- `<title>` on plan pages is `{name} — {beds} Bed {baths} Bath Champion {Single Wide|Double Wide|Multi-Section|Modular} Home, Auburn IN`.
- `sitemap.xml` only sends `lastmod` when the date is real: a guide's `updated`, a post's date, or the CMS row's `updated_at` (`ApiFloorPlan.updatedAt`). Do not put `new Date()` back.
- Known catalogue shape: 240 of the 400 active plans have a HUD/modular twin (same box, `H`/`M` model letter) and 328 share a model number with another series (Aspire ⇄ Paramount), so up to four pages describe one physical plan. The narrative cross-links them. Consolidating or canonicalising variants was a product decision, not a code one — Paramount was retired on 2026-09-26 and **the HUD/modular twins were canonicalised on 2026-10-31** (see "Modular twins canonicalise to their HUD page" below).

# Supabase reads retry, and never fake a 404

Vercel's functions intermittently fail to reach Supabase — production logs for 2026-09-10/11 show `ETIMEDOUT`, `ECONNRESET` and `UND_ERR_SOCKET` against the catalogue host every 20–60 minutes while Supabase's own edge logs show only 200s. Untreated, each failure was visible to buyers: the nine Prime plans that exist only in the CMS dropped out of the catalogue and 404'd, the other 33 fell back to the thinner repo copy (galleries down to one rendering), and the degraded render was then cached for the route's five-minute window. Kyle reported it as "Prime unit floor plans and photos just disappeared" (2026-09-11).

- `src/lib/resilient-fetch.ts` holds the policy: `withRetry` retries only transient network failures and 408/425/429/5xx (a 4xx is the database answering — never retried), and `rememberGood`/`recallGood` keep the last successful response per query in module memory (6 h max age, 500 entries, per function instance).
- `rest()` in `src/lib/supabase-content.ts` is the only caller: it retries at 200 ms and 600 ms, remembers each success, and on total failure serves the remembered response rather than letting the caller degrade. Both fallbacks log (`[supabase] retry N…`, `[supabase] SERVING LAST GOOD…`).
- `/floor-plans/[slug]` no longer catches every error into `notFound()`. `getApiFloorPlanBySlug` returns null only when the slug genuinely is not in the catalogue and throws when it could not find out; the page 404s on the first and lets the second surface. A transient failure must never be cached as "this home does not exist".
- `tests/resilient-fetch.test.ts` covers the real socket error codes, the retry bounds, the 404-is-not-retried rule, and the stale-copy age-out.

# Reviews are real or they are absent, and the owner is a named person

- `src/lib/reviews.ts` is the only place customer reviews may live. It was empty on purpose from 2026-09-14 (the three homepage testimonials "David B.", "Sarah M.", "James T." and the "4.8 Star rating from verified customers" badge were placeholder copy from the original build, confirmed by Kyle and removed) until **2026-12-01, when Kyle asked for the Google reviews to be used**: all five reviews on the Google Business Profile (4.6 stars) were copied in verbatim, including the 3-star one and the rating-only one, so `reviewStats()` matches the listing. Invented reviews breach Google's fake-engagement policy and the FTC endorsement rule. Add a row only by copying a real review verbatim, with the reviewer's own name, the date and a link, and never drop a low one — see "Google reviews on the homepage" below for the display and the no-schema rule.
- With no reviews, the homepage shows what a buyer can verify instead (Champion dealer status, line-item pricing, the showroom) and links to the Google listing. Real rows switch that section to quotes automatically.
- `src/app/design-system/page.tsx` keeps a testimonial card as a layout specimen; it is labelled "not a real customer". Never copy it onto a public page.
- The owner lives in `BUSINESS.owner` (`src/lib/business.ts`) and is published as a `Person` node by `ownerJsonLd()` — cited as the business `founder`, rendered by `src/components/OwnerIntro.tsx` on `/` and `/about`, and defined once on `/about` under the `OWNER_ID` `@id`. `BUSINESS.foundingDate` ("2024-11") is the one answer for how long the dealership has traded in prose; the JSON-LD `foundingDate` comes from `BUSINESS.foundingDay`, which needs a full calendar day and is empty until Kyle supplies one (see "Semrush 2026-10-09" below). Kyle's bio in `OwnerIntro.tsx` is a draft written from claims the site already made — he should rewrite it in his own words. Setting `BUSINESS.owner.image` to a real photograph makes both the section and the schema use it.
- Post bylines: a post whose `author` equals `BUSINESS.owner.name` publishes the owner `Person` as its schema author; anything else stays an Organization byline (`structuredData.article({ authorIsOwner })`). Never attribute a post to a person who did not write it.

# The page registry is built FROM the blog route's own source

`buildAllPages()` in `src/lib/pages.ts` feeds the "Related Resources" cards in `PageFooter`, the breadcrumb labels, and the static half of `sitemap.xml`. Getting its blog entries from the wrong place has now gone wrong twice, in opposite directions:

- It used to inject every post `blog.ts` marks published, but `/blog/[slug]` reads `local-posts.ts` alone — so twelve posts that exist only in the old editorial calendar were linked sitewide and listed in the sitemap while answering 404 in production (2026-09-14).
- The fix for that intersected the two lists, and **the intersection is empty** — `blog.ts` and `local-posts.ts` describe two disjoint sets. From 2026-09-14 to 2026-09-20 not one of the thirty live posts was registered. `getRelatedPages` returns `[]` for a URL it cannot find, so no post rendered a Related Resources section and no page anywhere could link to one; breadcrumbs fell back to title-casing the slug ("Champion Vs Clayton Homes"). The sitemap was unaffected — it reads `getApiBlogPosts()` directly.

The registry is now derived from `localBlogPosts`, so "advertised" and "renders" are the same set by construction. `blog.ts` is still read, but only to borrow curated `topics`; a post it does not know gets topics derived from its slug (`topicsForPost`), which only ever affects Related Resources ranking. `SitePage.shortTitle` carries the breadcrumb label — a post headline is "Subject: promise" and only the subject belongs in a crumb.

`tests/internal-links.test.ts` guards both directions now: no registry URL may 404, **and** every post the route serves must be registered, name itself in its breadcrumb, and be able to surface related pages.

# Never hand-write a business node — use `businessRef()`

A Semrush crawl (08 Sep 2026, exported 16 Sep) reported "Local Business / address / A value for the address field is required" on 15 pages — `/financing` and 14 location pages. The cause was four hand-written stubs of the shape `{ "@type": "LocalBusiness", name: "Factory Direct Homes Center" }` nested as a `provider` (`structuredData.service`), a `seller` (`structuredData.product` and the plan page's own Product node) and an `itemReviewed` (`structuredData.aggregateRating`). Two defects in one: schema.org requires `address` on a LocalBusiness, and a stub with no `@id` publishes a *second* business sharing our name — the duplicate-entity problem `business.ts` exists to prevent.

`businessRef()` in `src/lib/business.ts` is now the only way to nest the dealership inside another schema. It carries the canonical `@id` and `@type` plus name, url, telephone and `businessAddressJsonLd()`, so Google merges it with the full node from the root layout and it still validates standalone. `tests/structured-data.test.ts` walks every generator's output and fails if any business-typed node lacks an address or carries a different `@id`.

Semrush export dates are export dates, not crawl dates — check the compare-audits file for the real crawl timestamps before assuming a finding is current. Two of the six findings in that batch (`Low text to HTML ratio`, 42 pages; `Content not optimized`, 1) are inherent to a React/Next app that ships an RSC payload alongside the markup and are not worth chasing. `Broken external links` (48 across 31 pages) could not be verified from the agent sandbox — the network policy answers 403 for every outbound host — so that one needs Semrush's own drill-down or a check from an unrestricted machine; the external URLs the site cites live in `src/lib/citations.ts` and the guide pages.

# The factory is 30 miles away, and social profiles came from the old build

- **Plant size:** do not call Topeka "the largest Champion plant/factory in the country". The site said so in eighteen places with nothing to back it; Kyle had it removed on 2026-09-30 and the homepage "100% Factory Direct" stat replaced with "Line-Item / Quotes on Every Home". Say "Champion's Topeka, IN plant". Company-level lines ("Champion is one of the largest factory-built home producers in North America") are a different claim and stay. `tests/disclaimers.test.ts` fails on "largest" within 40 characters of plant/factory/facility.
- **Champion's rank and market share:** `/about` called Champion "America's #2 manufactured home builder" with a "20% market share", unsourced. Kyle had both softened on 2026-09-30 to "one of the largest producers of factory-built housing in North America" (the `/champion-homes` wording), and the two stat tiles now read "1953 / Building Since" and "2 / Indiana Plants". A rank or share figure changes yearly and needs a citation; `tests/disclaimers.test.ts` fails on a new one.
- **Distance:** Champion's Topeka plant is **30 miles** from the Auburn showroom (Kyle, 2026-09-16). The site had said 20 in 48 places and 30 in others; every Auburn-showroom-to-Topeka claim now says 30. City-to-city distances are a different measurement and were deliberately left alone — Auburn→Kendallville (20 miles), Auburn→Huntertown (20) and the Indianapolis distance table. Garrett→Topeka is 30 (Kyle, 2026-09-18) — note Garrett is only 5 miles from Auburn, so if that ever needs revisiting it should differ from the Auburn figure by roughly that much. If the factory figure ever changes again, grep for `30[ -]?mile` and check each hit's subject before editing; the Kendallville copy was a false positive on the first pass precisely because it reads "…from our Auburn showroom". That grep also missed the abbreviated forms: the homepage's "20mi / From the Factory" stat, its "20 Mile Delivery" badge and `/about`'s "20 mi / From Our Lot" stayed live until 2026-09-29. `tests/disclaimers.test.ts` now fails on any `20 mi`/`20mi`/`20 miles` within a line of "factory", "plant", "Topeka", "our lot" or "delivery", unless the line names the showroom (city distances).
- **Plants:** **Prime is always built at Champion's Decatur, IN plant** (Kyle, 2026-10-13); Aspire, Redman and Dutch are built in Topeka. Never write that every home, or Prime, comes from Topeka. About twenty lines did until 2026-10-13, plus every plan page's schema ("delivered from Topeka"); `tests/disclaimers.test.ts` now fails a line that puts Prime, or every/each/your home, in Topeka without naming Decatur. Decatur has no vetted mileage from the showroom, so publish none.
- **Social profiles:** `BUSINESS.sameAs` carries the five links Kyle publishes on the Google Business Profile itself, supplied from the listing on 2026-09-23: the Google listing, Facebook (`/FactoryDirectHomesCenter`), Instagram (`/factory_direct_homes_center/` — note the underscores), X (`/fd_homes_center`) and YouTube (`/@factorydirecthomescenter`). These replace the two recovered from the previous build's `utils/seo.js`, which had the Instagram handle wrong; a `sameAs` pointing at somebody else's profile asks Google to merge a stranger into our entity, so take these from the listing and nowhere else. There is no LinkedIn page. The Google listing has its own named export, `GOOGLE_LISTING_URL` — `reviews.ts` reads that rather than `sameAs[0]`, so the list can be reordered safely. `tests/structured-data.test.ts` holds the shape (absolute https, no duplicates, the listing present and equal to the review link).

# Calls and texts go to two different lines

The Google Business Profile advertises a **texting number that is not the voice
line** (Kyle, 2026-09-23, when he also made the voice number public on the
listing). The site's mobile "Text" button had always composed its message to the
voice line, so every text a buyer sent from their phone landed somewhere that
does not answer them — a lead lost silently, with the buyer believing they had
made contact.

- `BUSINESS.telephone` / `phoneDisplay` — the line that is **dialled**. This is
  the number on the listing, and the site publishes it in ~120 places.
- `BUSINESS.smsNumber` / `smsDisplay` — the line that receives **texts**. Only
  `MobileActionBar`'s Text button uses it today; anything else that opens a
  messaging app must read it too.
- `dialable()` turns either display form into the `+1…` digits an href wants.
  Never hand-write a number into an `sms:` href —
  `tests/contact-details.test.ts` scans `src/` and fails on `sms:` followed by a
  digit (an `sms:?&body=…` with no recipient, as in `ShareListing`'s
  share-with-a-friend link, is the one legitimate shape).

**Opening date:** the dealership opened **November 2024**, which is what
`BUSINESS.foundingDate` says and what `/`, `/about` and Ava tell visitors.
The Google listing said 21 September 2024; Kyle confirmed November is correct
and is fixing the listing (2026-09-23). Do not "correct" the site to match a
listing.

**The listing's own description is not a source.** It still says the Topeka
plant is "about 20 miles" away, which the site corrected to 30 a week earlier.
Facts flow from Kyle to this repo, not from the listing copy.

# Town pages: one /locations page per place, and no town blog posts

**The "Manufactured Homes in <Town>, Indiana" blog series is retired (2026-10-21).**
From 2026-08-12 to 2026-10-21 the blog grew to 86 such posts (84 live, two
scheduled), five a day at the end, each a practical subject with a town name on
it. Search Console for the 28 days to 2026-10-19 put every one of those URLs
together at **2 clicks and 82 impressions** (average position 12.6), and their
impressions fell to near zero from 2026-10-01 while Google's September 2026 spam
update (2026-09-24 to 2026-10-08) rolled out. The rest of the site was fine in
the same window — 907 clicks, 23.1K impressions, clicks up from ~20/day in July
to 30–45/day — so the posts were earning nothing and carrying the doorway-page
risk that the 2026-10-13 note below warned about. Kyle chose to consolidate: each
post now **301s** to its town's `/locations/<town>` page, or to the county page
it linked (`src/lib/town-post-redirects.ts`, spread in `next.config.ts`), the
post bodies are gone from `local-posts.ts`, `county-posts.ts` and
`CountyPostsList` are deleted, and county pages no longer list posts.
`tests/town-post-redirects.test.ts` fails if a post with the town-post slug shape
comes back, if a redirected slug is published again, or if anything links one.

Rules from here:

- **Do not add a blog post for a town or county.** A place that deserves
  coverage gets one `/locations/*` page (a county goes in
  `src/lib/county-pages.ts`), or a section on the county page it sits in. Never a
  second URL for the same place, whatever the angle.
- The four posts that remain (`champion-vs-clayton-homes`,
  `how-to-read-manufactured-home-quote`, `road-to-housing-act-manufactured-homes-2026`,
  `manufactured-home-cost-indiana`) are subject posts; new posts should be the
  same — a subject a buyer searches for, not a place name.
- Retiring a page later: add it to the redirect list that fits, never delete a
  URL without a 301.

**Location pages are being rewritten to be genuinely different (Kyle, 2026-10-23),
in batches, from public sources only.** Measured on the built site (5-word
shingles of each page's `<main>` text): the seven pages on `LocationPageTemplate`
were ~290 words with 25–28% of their text unique to them and 57% overlap with
their nearest neighbour. Batch 1 (Butler, Waterloo, Whitley, Wells, Adams,
Steuben, LaGrange) took them to ~1,000–1,250 words, 71–76% unique, 13–15%
overlap. Rules for the remaining batches:

- Each page is built around what is actually different about the place — who
  issues the permit there, septic/sewer, utilities, water and flood ground,
  roads — and every fact comes from a public source named in a comment at the
  top of the page file. A fact that cannot be confirmed (a gas provider, a
  town's manufactured-home rule) is left out, not guessed. Kyle supplies no
  local data (no delivered-home list, no photos), so do not imply any.
- `LocationPageTemplate` no longer has `deliveryCost`: it printed an unsourced
  per-town price ($1,800–$4,400), several under the pricing guide's own
  $2,500–$8,000 range. Freight reads "Quoted per route". Pages pass `facts`
  (the "At a glance" rows), `contacts` (public offices, linked to their own
  sites) and their own meta `description` via `generateLocationMetadata`.
- We name who answers; we never answer for them. "Ask the plan commission" is
  the shape — never "we check/verify zoning".
- `tests/location-pages.test.ts` fails on a dollar figure or `deliveryCost` on
  any template page, and on a template page without its own sections and FAQs.
- **Batch 2 (2026-10-23):** Howard, Cass, Delaware, Randolph, Fulton and
  St. Joseph in `county-pages.ts` went from 34–40% unique to 63–71% (overlap
  ~40% → 19–21%, the remainder being the shared `FOOTINGS`/`PER_ROUTE` text and
  the counties not yet rewritten). `CountyPage` now takes `sections`, `facts`,
  `contacts` and `metaDescription`, and the `[slug]` route renders them; the
  sources for each entry are in a comment above it. The same pass removed 22
  sentences sending readers to "our <Town> post" — those posts 301 back to the
  county page itself — and `tests/location-pages.test.ts` fails if one returns.
- **Batch 3 (2026-10-28):** Blackford, Jay, Grant, Wabash, Miami, Huntington,
  Marshall, Elkhart and Kosciusko — 41–53% unique → 59–67%, overlap 30–40% →
  18–21%. Every programmatic county page except Allen now carries sections,
  facts, contacts and its own meta description; the residual overlap is the
  route's shared copy (`FOOTINGS`, `PER_ROUTE`, the zoning-guide line, the CTA).
- **Batch 4 (2026-11-17):** the eight `CityLocationTemplate` towns —
  Kendallville, New Haven, Columbia City, Albion, Churubusco, Huntertown,
  Ligonier, Angola — 44–55% unique → 65–71%, overlap ~25% → 13–16%. The
  template now takes `facts`, `sections` and `contacts` like the other two,
  and its info bar says "Line-Item / Quotes on Every Home" instead of
  "Direct / Factory Pricing" (which read as no dealer margin). The rewrite
  removed what the old copy got wrong: "we deliver and set up your home"
  (four pages), "Noble County's zoning-friendly rules" (unsourced, and the
  county ordinance does not even apply inside its towns), "lowest-cost
  delivery" claims, an unvetted Topeka mileage on Angola, and Kendallville's
  "20 miles east" (it is west of Auburn). Facts worth knowing for the next
  edit: Albion, Avilla, Kendallville, Ligonier and Rome City issue their own
  permits (Noble County Building Dept.); Allen County DPS staffs Huntertown's
  planning while New Haven has its own; the Whitley joint department staffs
  both Columbia City and Churubusco; Ligonier's code is being revised (Plan
  Commission minutes, January 2026), so re-check its R5 rule before quoting
  it again. Electric providers in Kendallville, Albion, Angola, Huntertown and
  Churubusco are left out on purpose: no official source settles them.
  `tests/location-pages.test.ts` holds the sources comment, sections, facts,
  contacts, FAQs and description length for all eight, and fails on a dollar
  figure, "we set up", "zoning-friendly" or a low-freight claim.
- Not touched by batches 1–4: `/locations/allen-county` and the hand-built
  pages (Auburn, Fort Wayne, Garrett, DeKalb County, Noble County,
  Indianapolis, Rural Indiana, Toledo, Kalamazoo). Measure them before
  deciding they need a batch of their own.
- **Scheduling a post:** give it `publishAt` (an ISO instant; 13:00Z = 9 am Eastern) and set `date` to that day. Scheduled posts live in `allLocalBlogPosts`; everything that lists or serves posts reads `localBlogPosts`, which drops any post whose `publishAt` is after `SITE_BUILT_AT` — the **build** time, inlined by `next.config.ts` into server and client alike, so a deployment publishes a post everywhere (index, route, sitemap, registry, related cards) or nowhere. Consequence: **a post only appears after a production build made at or after its `publishAt`** — merge or redeploy on the day; the clock passing is not enough. `tests/scheduled-posts.test.ts` holds the cut-off, the date/`publishAt` match and the registry agreement; `tests/page-title.test.ts` checks scheduled titles too.
- `title` and `excerpt` are rendered as **text, not HTML** — put real Unicode characters in them (’ – —), never `&rsquo;`-style entities, which render literally. Entities are fine inside `html`.
- The usual claim rules apply: no home dollar figures, contractor ranges only from `/guides/pricing`, and never say FDHC performs site work or setup.

# The lender list lives in one file, and the loan officers stay off the public site

`src/lib/lenders.ts` holds the ten lenders from the sheet Kyle hands buyers with a credit
application (transcribed from his Acrobat doc on 2026-09-18). It is the single source for three
outputs that must never disagree: the `/financing#lenders` table, Ava's roster
(`lendersSection()` in `src/lib/ava-knowledge.ts`), and the printed sheet that goes into
DealerTide as the financing attachment (`npm run lender-sheet` →
`docs/lender-list/Factory-Direct-Homes-Center-Lender-List.pdf`, built by
`scripts/build-lender-sheet.ts` via LibreOffice; not a build step, not in `public/`).

- **Two contact lanes.** `phone`/`website` are the lender's public front door and are published.
  `directContact` is a named loan officer's email — printed sheet and CRM only. Those people did
  not agree to appear on a public page and a published address is scraped within days. Never
  render `directContact` in a page, a feed, a sitemap or an Ava reply.
- **Name them all, or name none.** A subset is a recommendation with the verb taken out. Ava's
  four-lender shortlist was fixed on 2026-09-23 on exactly this rule, but the sweep stopped there:
  on 2026-09-25 the same four names (21st Mortgage, Triad, Credit Human, Lake Michigan CU) were
  still typed into the homepage FAQ, `faqs.ts`, `/about`, the financing calculator's disclaimer,
  `blog.ts`, the privacy policy — as "financing **partners**" — and five blog posts. The homepage
  answer also still said we "work with" them and could "arrange land-home packages". All removed.
  `tests/disclaimers.test.ts` now derives the ten names from `LENDERS` and fails any file under
  `src/` that names some but not all of them; `lenders.ts` is the only exemption, and
  `ava-knowledge.ts` passes by naming all ten in full (it used shorthand — "Triad", "Lake Michigan
  CU" — which is why Ava's roster now spells each one exactly as `lenders.ts` does).
- **Never rank them.** The sheet's own disclaimer ("does not recommend any specific lender") and
  the authorization the buyer signs ("this selection was not referred or suggested") are what keep
  the referral question clean. No "our lender", no default, no sort by preference. Ava's block
  spells this out; keep it intact.
- **No lender rates or payments anywhere** — same no-dollar-figure rule as the rest of Ava and
  `plan-content.ts`.
- The DealerTide side (attachment upload + lender records) is UI configuration Kyle runs himself:
  the partner API has no lender or attachment endpoint, there is no DealerTide app on Zapier, and
  the agent sandbox cannot reach `renterinsight-api-prod.onrender.com` at all. Steps and the
  paste-ready table are in `docs/dealertide-lender-setup.md`.

# Every lead carries where it came from, and the cookie is the only source

Until 2026-09-20 no lead recorded any acquisition data — no `utm_*`, no `gclid`, no
referrer, no landing page — so a lead from a paid Google click and one from an organic blog
post were indistinguishable in DealerTide and in Supabase.

`src/lib/attribution.ts` is the whole model. Capture happens **once**, on the client,
into the first-party cookie `fdhc_attr` (90 days, `SameSite=Lax`, written by
`src/components/AttributionTracker.tsx` inside `TrackingProvider`). It is read on the
**server** at submit time — never from the form body.

- **One cookie, not nine form fields.** The browser sends it with every POST, so all nine
  lead entry points, and any tenth added later, inherit attribution with no work. A
  scripted POST also cannot forge a campaign into the CRM.
- **First touch AND last touch.** `mergeAttribution()` never overwrites the first touch,
  and only moves the last touch for an arrival that carries a real signal — so a visitor
  who clicks an ad, leaves, and returns by typing the domain still has the ad credited.
  Breaking that rule relabels every lead "direct" at the moment it converts. Tested.
- **Consent-aware.** No cookie while tracking is denied or Global Privacy Control is set,
  and an existing cookie is deleted the moment the visitor opts out.
- Readers: `readAttributionCookie()` (Request header) in `/api/leads`; `cookies()` in
  `src/app/actions/leads.ts`, which also forwards **only** this cookie on its internal
  fan-out — never the visitor's whole `Cookie` header, which would hand an admin session
  to an internal fetch.
- Outputs: `attributionColumns()` → the `leads` table; `attributionSummaryLines()` → the
  DealerTide note, the Resend email and the Sheets row; `/admin` → Leads shows a
  "Came from" column; `public.lead_attribution_report` resolves the channel for reporting.
- Referrals from ChatGPT, Perplexity, Claude, Gemini, Copilot, You.com and Phind are
  classified `medium = 'ai'` and bucketed as `answer engine`. That is the only direct
  measurement of AEO working; do not fold it back into `referral`.
- `click_id` is kept so a closed sale can later be uploaded to Google Ads / Meta as an
  offline conversion. Do not drop it.

**The migration ships before the code.** `supabase/migrations/20260920_lead_attribution.sql`
must be applied to the wired project (`mvetqzhjszlullttfkwa`) first — PostgREST rejects an
insert naming an unknown column with a 400, which takes every website lead down.
`tests/attribution.test.ts` asserts the column set matches the migration exactly.

# Turnstile is wired but inert until the keys exist

`src/lib/turnstile.ts` + `src/components/TurnstileField.tsx` add Cloudflare Turnstile on top
of the honeypot and fill-timer in `anti-spam.ts`. The widget lives inside `useAntiSpam()`,
so all seven form components got it without a line of change — put any future cross-cutting
form concern there too.

- Nothing loads and nothing is enforced until `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (widget) and
  `TURNSTILE_SECRET_KEY` (verification) are both set on Vercel.
- `appearance: "interaction-only"` — real visitors see no widget at all.
- Enforced only when the body carries `hp`, i.e. a real browser form. Ava's chat tools and
  the instant-quote server action post without it, the same exemption the honeypot makes.
- **Fails open.** Cloudflare unreachable → the lead is accepted and the reason logged. A
  few spam leads cost a minute each; a lost real lead costs a sale.

# One BreadcrumbList per page, and it comes from PageFooter

`PageFooter` emits a URL-derived `BreadcrumbList` on every non-home page. Until 2026-09-20
twenty-three pages *also* emitted their own, so each shipped two nodes disagreeing about
the labels for the same URL. Both validate individually — no schema checker catches it; you
only see it by counting nodes in the rendered HTML.

Do not add `structuredData.breadcrumb(...)` to a page. The single exception is
`/floor-plans/[slug]`, whose trail includes the series and cannot be derived from the URL;
`PageFooter` stands down for `/floor-plans/*`. `tests/structured-data.test.ts` scans the
source and fails if a third emitter appears.

The same test now also rejects any node **named** "Factory Direct Homes Center" that lacks
the canonical `@id` — the blog detail page had been publishing a second `Organization` with
our name on every post, which the earlier LocalBusiness-only guard did not see. A genuinely
different author (a guest byline) is still allowed to be its own node.

# /search exists because the schema says it does

`structuredData.website()` publishes a `SearchAction` targeting
`/search?q={search_term_string}`. That URL answered 404 until 2026-09-20 — the site was
advertising a search endpoint it did not have.

`src/app/search/page.tsx` renders results **on the server** from the query string, so it
works with no JavaScript and can be read by a crawler or an answer engine. It is
`noindex, follow` on purpose: an infinite space of `?q=` URLs in the index is the classic
thin-content pattern and competes with the floor-plan pages that should rank.

The query logic lives in `src/lib/site-search.ts`, shared by the page and `GET /api/search`.
`tests/internal-links.test.ts` fails if the SearchAction ever points at a route that does
not exist.

# Lint runs in CI, and the count cannot grow again

`.github/workflows/test.yml` ran `npm test` and `tsc --noEmit` but never ESLint. That is how
the repo accumulated **73 errors and 28 warnings** by 2026-09-20 without anyone noticing —
including a `getImageProps` helper that accepted a `customAlt` and never returned it, so the
first caller would have shipped images with no alt text.

`npm run lint` is now a CI step, and the script passes `--max-warnings 0` so local and CI
agree and a *warning* fails too. Three consequences worth knowing:

- **A new violation of any rule fails the build.** Verified by injecting one of each and
  watching CI's own command reject it.
- **`react-hooks/set-state-in-effect` is at error level with no suppressions left.** Six sites
  were quarantined when lint first went into CI; all six were fixed on 2026-09-20 (see "Browser
  values are snapshotted, never written in from an effect" below). Nothing in the tree suppresses
  this rule any more — keep it that way.
- **Stale suppressions fail too.** An unused `eslint-disable` directive is reported as a
  warning, and warnings fail, so a suppression cannot outlive the problem it was hiding. That is
  how the six above got cleaned up: fixing each one made its own comment fail the build.

Four `<img>` elements are suppressed on purpose: the Meta Pixel `<noscript>` beacon (next/image
renders nothing without JavaScript, which is the only case that element exists for) and two
admin thumbnails behind auth (never indexed, never an LCP element, and routing arbitrary
storage paths through the optimiser bills a transform per thumbnail for nothing).

`.claude/**` is in `globalIgnores` — agent scratch, not application code.

Do not add a blanket rule downgrade or a file-level `/* eslint-disable */` to get a change
through. Suppress the one line, say why, and say what the real fix is.


# Browser values are snapshotted, never written in from an effect

Six components used to render the server's value and then overwrite it from a mount effect —
the query string, `localStorage`, the sale clock, and the financing calculator's own totals.
Every visitor paid two renders, and `react-hooks/set-state-in-effect` flags the pattern because
React has a primitive for it. All six were fixed on 2026-09-20.

`src/lib/use-browser-value.ts` holds the primitive: `useLocationSearch()`,
`useLocalStorageValue(key)` and `useIsHydrated()`, each a `useSyncExternalStore` with a server
snapshot and a client snapshot. React renders the server value, hydrates against it, then swaps
— **without** reporting a mismatch, which is the whole reason the effects existed.

Two rules when reaching for it:

- **Snapshots must be primitives.** React compares them with `Object.is`, so returning a fresh
  object or a `URLSearchParams` is an infinite render loop. Return the raw string and parse it in
  a `useMemo` at the call site.
- **Do not use `useSearchParams` here.** In a prerendered route it pushes the client tree up to
  the nearest Suspense boundary out of the initial HTML. On `/floor-plans` that would have taken
  all 193 floor-plan card links and the `ItemList` schema out of the page — the file's own header
  said so before any of this, and the build output was checked after.

Derived values are computed during render, not stored:

- `PaymentCalculator` no longer keeps `interestRate` or the three totals in state. The rate comes
  from `rateFor()` and the totals from `amortise()`, both in `src/lib/payment-math.ts`, whose
  outputs are pinned by `tests/payment-math.test.ts` against figures captured from the old
  implementation. **That table is the contract — if a change moves those numbers it has changed
  what a buyer is told.** Verified in a real browser too: $738 / $639 / $1,064 for good /
  excellent / poor at the default price and term.
- `getSaleStatus()` now delegates to `saleStatusForDay(today)`, so the sale is a pure function of
  a sortable day string and `AnnouncementBar` can snapshot that day. An ended promo renders
  nothing from the first paint instead of flashing and retracting.
- `loadCampaigns(raw?)` takes the already-snapshotted storage entry, so the admin editor's memo
  depends on something real rather than reading `localStorage` behind React's back.

Editable state seeded from a URL (`FloorPlansGrid`) uses React's adjust-during-render pattern
against the query string it came from — never an effect. Only a parameter that is actually
present overrides the current value, so a filter the shopper has cleared is not re-applied.

# A page tells the layout which home it is about

`MobileActionBar` is in the root layout, so it asks for a quote from every page
on the site. Until 2026-09-21 that quote was always `modelName="Direct Inquiry"` —
including on `/floor-plans/[slug]`, the one page where the buyer's interest is
unambiguous. The floor-plan *cards* already passed `p.name`, so a quote taken
from the grid reached DealerTide, Supabase and the alert email better attributed
than a quote taken from the detail page.

`src/lib/current-home.ts` is the handover. The plan page renders
`<CurrentHome name={plan.name} series={plan.series} />` (renders nothing); the
bar reads it with `useCurrentHome()`.

- **Not React context** — context flows down, and the bar is a sibling of
  `{children}`, not a descendant.
- **Not a route lookup** — the pathname carries the slug, but turning a slug into
  a display name in the browser means shipping the catalogue to it.
- **The snapshot is an encoded string**, for the `Object.is` reason in
  `use-browser-value.ts`. Returning a fresh `{ name, series }` per call is an
  infinite render loop.
- **Registration is an effect, and its cleanup only clears its own value.** React
  does not promise an order between the departing page's cleanup and the arriving
  page's effect; without that guard, a plan→plan navigation silently drops back to
  "Direct Inquiry". Both orders are covered in `tests/current-home.test.ts`.

Anything else in the layout that should know the current home reads the same hook.
Do not add a second channel.

# Disclaimer coverage is three layers, and legibility is part of the disclosure

Three different notices, placed three different ways. Keep them straight.

- **Sitewide, automatic:** the Regulation Z financing disclosure and the HUD notice
  (`ComplianceDisclaimers`) plus the one-line specs summary in the copyright row.
  `Footer` renders them and the root layout renders `Footer`, so every page has
  them. That chain is the whole mechanism — break either link and the site
  silently loses both disclosures everywhere.
- **Per page, where the claims are:** the Champion specifications disclaimer
  (`SpecsDisclaimer`) belongs on a page only when that page shows floor plans,
  renderings or specs. It was on the two `/floor-plans` routes and nowhere else
  until 2026-09-23, so the homepage, the five series pages, both sale routes and
  the configurator all displayed renderings with no "may show optional features
  not included in the base price".
- **Per offer:** `SaleDisclaimer` and `PricingDisclaimer` qualify the promotion
  and the prices, not the renderings. They do not substitute for the specs
  disclaimer and the specs disclaimer does not substitute for them.

`tests/disclaimers.test.ts` guards all of it: the layout → Footer →
`ComplianceDisclaimers` chain, and a source scan that fails when a public page
imports a plan-rendering component (`FeaturedHomes`, `FloorPlanCard`,
`FloorPlansGrid`, `HomeDesigner`, `SaleHomesGrid`, `AllSaleHomesTable`,
`PriceTriple`) without rendering `SpecsDisclaimer`. Add a new plan component to
that list when you write one.

**A notice nobody can read is not a notice.** These were the lowest-contrast
text on the site: `SpecsDisclaimer` at **2.39:1** on cream, the Reg Z and HUD
block at **3.07:1** in the footer, both well under the 4.5:1 AA threshold, and
the compliance pair was set at 11px. Exactly backwards for the two blocks a
regulator would look at. They are now 8.25:1 / 5.71:1 at 12px, measured in a
browser with the alpha composited against the real background, and the test
fails if `--color-gray-light`, `--color-gray` or `text-[11px]` comes back.
`SpecsDisclaimer` takes `tone="dark"` for dark surfaces rather than a competing
text-colour utility in `className`.

One more trap found on the way: an HTML entity inside a JSX **expression** is a
plain string, so React prints it verbatim — `/homes-on-sale` showed every
visitor the heading "Don&rsquo;t Miss Out on These Savings". The same test scans
for that now. Use the real character.

# We sell and deliver the home. The buyer owns everything that touches the land

Kyle, 2026-09-23: *"Clients are responsible for all of their own site work, setup,
and foundation work. Our model has not changed."* The site had drifted from that
in nine places, all removed the same day:

- `/guides/zoning` offered **"free zoning checks"** — a panel promising we would
  contact the local office and verify zoning compliance, permit requirements,
  **setback calculations** and utility availability, with a "Request Zoning
  Check" CTA. Setback calculations are engineering; we do not do them.
- Five pages said some form of **"we verify zoning for your property"**
  (`/`, `/locations/fort-wayne`, `/locations/indianapolis`,
  `/locations/rural-indiana`, `/guides/buyers-guide`), plus Ava's objection
  library and two `county-pages.ts` entries — one of which claimed **"we
  coordinate the pier layout with your foundation contractor"**.

What we may say: we sell factory-direct, we arrange delivery, we hand over the
referral list of licensed and insured contractors, and we can tell a buyer which
office answers for their county. What we may not say: that we verify, check or
evaluate zoning for a parcel, or that we perform site work, foundations or setup.
"We recommend checking with the county" is advice and is fine.

`tests/disclaimers.test.ts` scans every source line for the claim shapes and
fails on a new one. The clause guards in those patterns matter: without them
"We arrange transport; your contractor handles the site" matched, which says
exactly the right thing. Four real violations were injected and confirmed caught.

Also removed that day, at Kyle's request: the **"Counties We Serve in {state}"**
lists on `/guides/zoning` (14 Indiana, 12 Ohio, 12 Michigan counties). The
`/locations/*` pages remain the place the service area is stated.

# Catalogue alt text is generated, and 97% of it is specific

945 photos in Champion's Box manifest are the bulk of the site's imagery, and
their alt text comes from `describeImageFile()` in `src/lib/image-alt.ts`
reading the room out of the filename. The quality of that one function is the
alt quality across ~200 floor-plan pages.

Coverage went 89.4% → **97.4%** on 2026-09-23 by fixing three things:

- **A digit straight after a letter is not a word boundary.** Every `ROOMS`
  pattern ends in `\b`, so `…-bedroom2`, `…-kitchen3` and `…-primary-bedroom2`
  described nothing at all. `describeImageFile` now splits `([a-z])(\d)`.
- `drone` / `aerial` → "aerial exterior view"; `utilities` (the pattern only had
  singular `utility`); `details` → "detail view", ranked last so a named room
  always wins.

The 25 that still fall back are mostly Champion's `_LR` suffix
(`1456H22P01_LR.jpg`). **Do not map it to "living room."** It is the only
two-letter suffix in the whole manifest and 121 other files spell "living" out,
which reads as a resolution marker, not a room code. A wrong alt is worse than a
generic one. One file is Champion's own typo, `famiy-room`; not worth a pattern.

`tests/image-alt.test.ts` pins the floor at 95% against the real manifest and
locks the filename shapes. No image in the repo is missing meaningful alt text:
five `alt=""` are genuinely decorative (a 20%-opacity quote mark, a 7%-opacity
background, two admin thumbnails behind auth, the Meta Pixel noscript beacon).

## Every catalogue image gets checked, and the bar differs by `kind`

Kyle, 2026-09-28, after catching 14 bad rows I had added: *"You should have known
to do this before I said anything. Please make sure you add this step to all
images being used currently and in the future."*

**`npm run image-audit`** (`scripts/audit-image-alt.mts` — an ES module, because its
top-level `await` does not load under tsx's CommonJS mode in this package; run it as
`vercel env run -- npm run image-audit`) reads every `floor_plan_images` row on
an active, non-retired plan and exits non-zero on a real defect. Run it after
anything that adds catalogue imagery. It exists as a *script* rather than a test
because `tests/image-alt.test.ts` pins `public/seed/box-import-manifest.json` — a
committed file, checkable in CI with no network — and therefore cannot see a row
added later by `/admin`, by a migration, or by an agent writing SQL. That blind
spot is exactly how the 14 rows landed.

**The bar is not the same for every image, and conflating them gives a wrong
answer.** Measured 2026-09-28 across 771 rows on 214 published plans:

| `kind` | rows | names a room | what "good" means |
|---|---|---|---|
| `gallery` | 548 | **96.5%** | a photo of *part* of a home — the alt must say which part |
| `banner` | 191 | 21% | a hero shot of the *whole* home; "Woodward multi-section home by Champion Homes" **is** the right alt |
| `floorplan` | 20 | 100% | a drawing |
| `rendering` | 12 | 0% | all Champion's `_LR` suffix — deliberately left alone, see above |

Scoring banners against a room-naming bar produced a misleading "72.9%" and
nearly triggered a pointless rewrite of alt text that was already correct. The
audit keeps the two apart; `tests/image-alt.test.ts` pins the fallback shape a
hero image relies on.

The audit also fails on the two defects that are never a judgement call: a
**document filed as a photo** (a sales sheet is `kind='floorplan'`, never
`kind='gallery'`) and an **absolute URL in `path`** (it bypasses `imgUrl()`).

`rendering`/`render` now maps to "exterior rendering" — eleven files in
`/images/prime/` described nothing before. It is ranked *below* the named rooms,
so `kitchen-rendering.webp` is still "kitchen". Both directions are
injection-tested, and the ordering assertion uses a filename carrying **both**
words: the first version tested it with a filename that had no "rendering" in it
at all and so proved nothing, and passed while the rule was hoisted above every
room.

**The 10 gallery photos that still fall back are correct as they are.** Each is a
plan's own card image reused in its gallery, so the filename is just a model
number (`2460h42096.webp`, `legacy/silverton-2856h32174.webp`) — there is no room
to name because the picture is the whole home. Do not invent "exterior" for them,
for the same reason `_LR` is left alone.

# We do not do financing. The buyer picks their own lender, and we rank nobody

Kyle, 2026-09-23: *"we don't do financing at all. Clients choose their own
financial lender we provide them a list our clients have done business with in
the past but we make no recommendations and we do not pull credit."* That is
the same shape of drift as the site-work one, and it carries more weight —
offering to arrange credit, or steering a buyer to one lender, is what
separates a dealer from a credit broker.

Removed the same day, across sixteen places:

- `/financing` carried **two** lender presentations. The lower one is the
  neutral table from `lenders.ts` with `LENDER_DISCLAIMER`. The upper one was a
  `lendingPartners` array of five promotional cards — "One of the nation's
  largest manufactured home lenders", "Industry leader" — each with a
  `bestFor:` field rendered under a **"Best for:"** label. A per-lender ranking
  with no verb in it, a few hundred pixels above the table that says we
  recommend nobody. The page contradicted itself; the array and its section are
  gone and the directory now carries the neutrality sentence.
- Its CTA said **"We'll connect you with the right lender for your situation"**,
  the Contact card offered **"personalized financing guidance from our team"**,
  an AEO answer opened **"Our primary lenders include…"**, and "Sources &
  References" cited two of the ten lenders as **"Leading…"** and **"Industry
  leader…"** (now CFPB and HUD, who rank nobody).
- The one nothing could see: a **`Service` node named "Manufactured Home
  Financing" with the dealership as its `provider`**. Invisible to a visitor
  and to a copy guard, and it told Google we are in the lending business. The
  remaining `structuredData.service` nodes are all sales and delivery.
- The rest were sentences in `ava-knowledge.ts`, `faqs.ts`, `about`,
  `HomeSections`, `local-posts`, two guides and three location pages.

What we may say: we hand over a list of lenders our customers have used, we
name no favourite, and a buyer may apply to as many as they like. What we may
not say: that we offer, arrange, broker or help compare financing; that any
lender is ours, primary, preferred or best for anything; or that we pull,
run or check credit.

`tests/disclaimers.test.ts` guards it three ways, because one scan missed each
of the other two shapes:

- **Sentences** — the "we…" claim patterns. Their clause guards stop at `;`,
  and an HTML entity carries one, so `We&apos;ll connect you with the right
  lender` walked straight through the first version. Entities are flattened
  before matching now; four real phrasings were injected and confirmed caught.
- **Data fields** — a recommendation label ("best for", "ideal for", "top
  pick") within eight lines of a named lender. A loan *type* may still be
  "best for buyers without land"; that is product education. Naming a company
  next to it is what makes it a recommendation.
- **Schema** — a `structuredData.service` whose name or description mentions
  financing, a loan, credit, lending or a mortgage.

# Two lists leave this dealership, and neither one is a recommendation

Kyle, 2026-09-23: *"We do not make decisions for anything not a lender or
contractor — we provide information so the client can choose. No
recommendations disclaimers are important and should be present every place
that matters."* (Same message: *"We do have lending partners but we don't
personally offer in house financing."*)

The lender sheet had a disclaimer. The contractor referral list had none, on
any of the fifteen pages that offered it — same exposure, opposite treatment.
An unqualified "our referral list of licensed and insured contractors" reads as
a vouch for crews we do not hire, supervise, schedule or warrant.

**No "referral" in the copy (Kyle, 2026-10-19):** *"We do not make referrals but we can provide a list of contractors to help you but in no way are we referring or making recommendations on who you should use."* Every "referral list" became "a list of licensed and insured contractors past customers have used" (or "contractor list"), "contractor referrals for setup" became "a list of setup contractors past customers have used", the footer label reads "Lender and contractor lists", and Ava is told never to use the word. `tests/disclaimers.test.ts` fails on "referral(s)" in any non-comment line under `src/` (code names such as `referrals.ts` and analytics' "referral" medium are exempt). The buyer's signed lender authorization still says "not referred or suggested" — that is the document's own negation and stays verbatim.

`src/lib/referrals.ts` is the single source for all three wordings —
`LENDER_NO_RECOMMENDATION`, `CONTRACTOR_NO_RECOMMENDATION` and the one-line
`REFERRAL_NO_RECOMMENDATION`. Nothing retypes them.

- **Sitewide:** `ReferralDisclaimer` is inside `ComplianceDisclaimers`, so the
  one-line version rides the layout → `Footer` chain onto every page, next to
  Reg Z and HUD.
- **Where the claim is:** `NoRecommendationNotice` (`subject="lenders" |
  "contractors" | "both"`) renders on every page that names either list —
  `/financing`, five guides, the homepage sections, both location templates and
  the six standalone location pages. Eight city pages inherit it from
  `CityLocationTemplate`, and the guard follows that one level of delegation.
- Contrast is the same 8.25:1 at 12px as `SpecsDisclaimer`, measured in a
  browser with the alpha composited. `tone="dark"` exists for dark surfaces.

**On the phrase "lending partners":** Kyle is right that these are lenders he
works with, but the phrase stays off public pages, because the buyer's own
signed authorization says *"this selection was not referred or suggested"* and
the page's disclaimer says we recommend nobody — "partner" contradicts both in
the one place a regulator would read them together. The guard enforces that.
It is a wording call, not a fact about the relationships, and Kyle can overrule
it; if he does, the disclaimer has to change with it.

Fixed in the same pass, all three of which had survived the earlier sweeps:
Ava's "help check zoning" (we never verify a parcel), her four-lender shortlist
("name them all or none"), `blog.ts`'s "Our team can walk you through your best
options", and two surviving "we can help you check your parcel" claims in
`plan-content.ts` and the Garrett page.

`tests/disclaimers.test.ts` guards both halves: a page that names either list
must render the notice (injection-tested in both directions, including the
template case), and `ComplianceDisclaimers` must keep `ReferralDisclaimer` with
its wording coming from `referrals.ts`.

# Focus, motion and the ld+json escape: three fixes you can only confirm in a browser

Shipped 2026-09-25, and every one of them was mis-diagnosed at least once from
source alone. The lesson repeats: measure the rendered page, and measure it
**after** transitions settle.

**The focus indicator was orange on orange.** Brand buttons carry a permanent
`box-shadow: 0 0 0 2px var(--color-orange)` ring, and the global
`:focus-visible` rule drew a *second* orange outline 2px outside it. Tabbing
onto a button swapped one orange ring for two, which is not a state change a
keyboard user can rely on — WCAG 2.4.11 wants the indicator to contrast 3:1
against what it touches, and orange against orange is 1:1. Brand buttons now
get their own `:focus-visible`: orange ring, 3px white gap, 3px charcoal halo,
which reads on cream, white and the dark sections alike.

Two traps on the way, both of which produced a *wrong* diagnosis first:

- **`button { transition: all 0.3s }` animates box-shadow.** Every measurement
  taken at the moment of focus caught the ring mid-interpolation — layers
  reported as `rgba(0,0,0,0) 0px` and screenshots showed a thinner ring than
  the resting state, which is how "the focus ring is invisible" and "focus
  makes it weaker" both got written down. At t=400ms the real value was there
  all along. The new rule sets `transition: none`, because focus is a state,
  not an animation.
- `getComputedStyle` and the CSSOM disagreed with the served stylesheet often
  enough to be useless on their own. CDP's `CSS.getMatchedStylesForNode` with
  `forcePseudoState` is the tool that actually answers "which rule wins".

**Reduced motion is now honoured.** `@media (prefers-reduced-motion: reduce)`
collapses animation and transition durations and forces `scroll-behavior: auto`
(a zero duration does not stop smooth scrolling — it needs the explicit
override). This is safe *here* specifically because `FadeIn` reveals content by
flipping an inline `opacity` from an IntersectionObserver, not with a CSS
animation: collapsing the duration makes the reveal instant. Verified in
Chromium with reduced motion emulated — 0 of 33 fade wrappers stay transparent,
versus a 700ms fade otherwise. If a future reveal is ever driven by a CSS
`animation`, re-check this block before trusting it.

**Every ld+json block escapes `<` now.** Inside a `<script>` the HTML parser
stops at the first `</script` — JSON quoting is irrelevant, because the parser
never looks inside the JSON. Five emitters existed and only `JsonLd.tsx`
escaped. `jsonLdScript()` in `src/lib/json-ld.ts` is the only serialiser now.
Nothing in the catalogue or the repo carries a `<` in a schema field today
(checked before and after), so this is a guard, not a repair. U+2028 and U+2029
are deliberately *not* escaped: an ld+json block is parsed as JSON, never
executed, so the inline-script hazard does not apply.

Also fixed in the pass: the homepage hero `ImageObject` named a hand-written
`Organization` author with our name and no `@id` — a second business node, the
thing `businessRef()` exists to prevent — and the footer's four column headings
and three opening-hours lines sat at **3.07:1** (`--color-gray` is 4.7:1 on
white but only 3.07:1 on the dark footer). Now 5.71:1 at 12px, measured.

`tests/structured-data.test.ts` fails on an ld+json block built with a raw
`JSON.stringify`, and asserts the escaper both closes `</script` and still
round-trips through `JSON.parse`. Injection-tested.

# Paramount is retired, and not one of its URLs was thrown away

Kyle, 2026-09-26: *"remove Paramount Series and the floor plans associated with
it … However I would like to make sure we do everything we can to capture leads
and website traffic for Redman and Paramount Series."* Those two halves only
hold together if nothing 404s, so nothing does.

**Paramount was never a separate range.** Champion's own literature calls it
"Redman Paramount" (see the standards-sheet citation at the top of
`paramount-content.ts`), and `catalog-index.ts` had already recorded that the
Aspire/Paramount split could not be settled from Champion's price sheet —
`aspire-floor-plans.ts` and `paramount-floor-plans.ts` each claimed 41 of the
same model numbers. Measured against the catalogue on 2026-09-26, **164 of the
186 active Paramount plans were the same Champion model number as an Aspire
plan**, and in every one of those 164 cases the surviving slug is the same slug
with `paramount-` swapped for `aspire-` (verified in SQL: 164 follow the rule, 0
break it, 0 destinations missing or inactive). So retiring Paramount mostly
*consolidated duplicate pages for one physical home* — the thing `AGENTS.md`
already flagged as "a product decision, not a code one". Kyle has now made it.

- `src/lib/retired-series.ts` is the whole model: the 186 slugs, the 22 with no
  twin, `paramountDestination()`, and `retiredSeriesRedirects` (186 plan 301s
  plus `/series/paramount`). `next.config.ts` spreads it **before**
  `legacyFloorPlanRedirects`, whose Paramount destinations were repointed at the
  same targets so a pre-CMS URL still resolves in **one** hop, not two.
- **The 22 that only ever came as Paramount** are the big Alberta, Apollo,
  Fenton, Myrtle, Red Cedar and Stafford sectionals. They land on
  `/series/redman`, which now names all six families with their widths and sizes
  and offers a quote — a page that answers the search, not a bare form. None of
  the 22 is on the master price sheet, so no home left the sale.
- **Suppression is in code, not in Supabase.** `published()` in `api-content.ts`
  filters retired homes out of `getApiFloorPlans()` (so: grid, sitemap, featured
  set, configurator, Ava's catalogue, series hubs) and `getApiFloorPlanBySlug()`
  returns null for a retired slug *or* a retired series label. Flipping
  `is_active` in the CMS instead would have skipped review and would not have
  covered the repo-published copies at all.
- `catalog-index.ts`'s 61 Paramount entries now name the Aspire page for the
  same model, so the sale page links to the listing that is still for sale and
  labels it correctly. The featured thirty are now Aspire 20 / Prime 10 (ten
  single and ten multi-section in Aspire, five and five in Prime), and the copy
  on `/homes-on-sale` says that rather than "ten each from three series".
- `/series/paramount` is gone from `seriesHubs` and from the page registry; the
  Redman entry inherited its priority and keeps a `paramount` topic so a page
  about the old range can still surface its replacement.

**`/images/paramount/**` stays.** Those are photo filenames on disk for homes
that still sell as Aspire; 44 of them appear in the sitemap as `<image:loc>`
entries and none is a page URL. Renaming them would churn every location page
hero for nothing. `series.ts` keeps its `paramount` keyword too — the label has
to be *recognised* to be filtered — and `image-alt.ts` keeps stripping the word
out of legacy filenames.

**Known consequence, not fixed here.** The repo-published catalogue has never
carried a plain `aspire-*` slug (it uses `dutch-aspire-*`, `paramount-*`,
`prime-*`), so in the degraded path where `getSupabaseFloorPlans()` returns `[]`
the 164 redirect destinations are not in the fallback list. This does not create
a new failure class — the 172 CMS Aspire plans already behave that way, and
`getSupabaseFloorPlanBySlug` throws rather than faking a 404 at runtime — but it
does move 186 more URLs into it. Closing it properly means re-slugging the repo
data files to match the CMS, which collides with `mergePlans`' local-wins rule
and would let the repo copy override CMS data for 164 live plans. That is its
own change, with its own testing.

`tests/retired-series.test.ts` holds the line: every retired URL has exactly one
301 to a live, non-retired destination; no redirect chains; nothing in `src/`
links a retired URL; no hub or registry entry publishes a retired series; the
Redman hub carries the Paramount term and names all six orphan families; and a
source scan fails any page that reads as an offer to sell a Paramount home
(sentences that explain the retirement are exempt). Four violation shapes were
injected and confirmed caught.


# The sale page links the page Google can see, and the photos moved first

Until 2026-09-28, 42 of the `CATALOG_INDEX` entries that `/homes-on-sale` takes
its links from named a `dutch-aspire-*` slug. Those pages come from the repo
data files, not the CMS, and `mergePlans()` drops a repo plan whose CMS twin
carries the same series and model code — so **not one of the 42 was in
`/floor-plans`, `sitemap.xml`, the featured set or Ava's catalogue** (measured:
0 of 42 in the live sitemap, against 172 for the CMS Aspire pages). They still
*rendered*, because `getApiFloorPlanBySlug` falls back to the repo list, so
nothing 404'd and nothing looked wrong. Every buyer who clicked a sale home just
landed on a duplicate of the CMS page that Google cannot index.

All 42 now point at the CMS page. The ordering mattered:

- **The photography shipped before the links.** 14 of the CMS records carried
  only the banner and the option drawing, while the repo twin showed Champion's
  photo set — the Woodward pair 13 photos vs 2, the 1672 15 vs 3. Switching
  first would have stripped those from the page buyers actually reach.
  `supabase/migrations/20260928_catalogue_photo_parity.sql` carries the **34
  professional shots** across and closes those three gaps completely.
- **Parity was the wrong target, and copying it blindly was a real mistake.**
  The first version of that migration reproduced the repo galleries exactly —
  including 14 rows of legacy S3 *banner* art. On a page Google cannot see that
  art cost nothing; on the canonical page it is a liability, and it took Kyle
  asking "did you verify all images have metadata correctly input for SEO" to
  catch it. Each one was **~600×400** against the photos' 1800×1200, showed a
  **different model number** (the 2856/2860 Warren banners landed on the 2852
  Warren's page), had no room in the filename so `describeImageFile()` returned
  `""` and the alt fell back to the generic form — **13 of 48 additions, i.e.
  72.9% specific against the 95% floor `tests/image-alt.test.ts` holds** — and
  one was a **sales sheet, not a photograph**, filed as `kind='gallery'`.
  `sitemap.ts` feeds `plan.gallery` into `<image:loc>`, so all of it would have
  gone to Google Images. All 14 rows were deleted. Eleven homes now show one or
  two fewer images than their repo twin did; what they lost was a blurry
  thumbnail of another length of the same home. **Check what an image *is*
  before copying a gallery — matching a count is not the goal.**
- **No upload was needed.** `floor_plan_images.path` already holds two forms and
  `imgUrl()` resolves both: `/images/…` for a file served from the repo, and a
  bare storage key (`legacy/…`) for the bucket. **Never an absolute URL** —
  there were 0 in the table and adding one would bypass `imgUrl()`.
- **Every added row is `kind = 'gallery'`, appended after the existing rows.**
  `banner` would compete with the `floor_plans.banner_image` column, and
  `floorplan` would change which image `drawingFrom()` picks as the plan
  drawing. Appending keeps the existing `-opt2` row winning that pick — checked
  for all 14, since `DRAWING_RE` matches `floor-plan` and *every* resolved
  storage URL contains `/floor-plans/`.
- **Slugs are not a prefix swap.** The CMS drops the family name on some models
  (`dutch-aspire-westbrook-1676h32107` → `aspire-1676h32107`). Read each slug
  from the CMS row for that model number; rewriting the old slug invents a URL
  that 404s.

`tests/catalog-index.test.ts` fails if an entry points back at a
`dutch-aspire-*` slug, at a retired series or plan, or at a slug whose prefix
disagrees with its series. Both violation shapes were injected and confirmed
caught.

**Two measurement traps cost a wrong answer here first.** Counting every image
on a rendered plan page includes the four comparable-home cards, so a 9-vs-9
gallery reads as "13 vs 14" — count only the gallery. And reading `mergePlans()`
alone says these URLs cannot resolve; the detail route has its own fallback, so
they do. Fetch the page.

# We are the dealer. Never say the buyer buys "from the factory"

Kyle, 2026-09-28: *"Champion only sells to dealers."* The site had drifted into saying
buyers "buy directly from the factory through us", "skip the traditional dealer markup",
and get "no middlemen". Those claims deny that we are a dealer. They were removed from
`/`, `/about`, the Auburn, Huntertown, Columbia City and New Haven location pages,
`blog.ts` and `local-posts.ts`. At his request the site also no longer discusses Champion's
sales channel at all, so there is no "Champion sells only through dealers" FAQ.

What we may say: "Factory Direct" is the business name; we order each home from
Champion's Topeka plant, quote it line by line and arrange delivery. What we may not say:
that the buyer purchases from the factory or the manufacturer, or that there is no dealer,
dealer markup or middleman in the sale.

Also removed at Kyle's request the same day: any claim of "no dealer markup" or "zero
markup" on contractor or site work (the pricing guide, two city posts, Ava's context).
Say only that the buyer hires and pays their own contractors.

**"Factory direct" is back, said honestly (Kyle, 2026-10-13):** *"I do buy from the
factory for the customer but you must be a dealer to buy from the factory."* He also
confirmed every home is built to order and ships straight from the plant to the buyer's
land, and that there is no wholesaler or distributor between Champion and us. That
reverses the 2026-09-28 "don't discuss Champion's sales channel" request: the channel is
now the explanation. `src/lib/factory-direct.ts` is the one wording — the homepage
"Factory Direct Mobile & Manufactured Homes" section and its first FAQ, the `/about` FAQ
and Ava all read it. Key titles (homepage description, single/double wide, Fort Wayne,
Auburn, Kendallville) lead with "Factory Direct". Two accuracy traps: **Prime is built in
Decatur, not Topeka**, so the shared copy names both plants; and the margin is real —
say "one dealer's margin, ours", never "no markup". `tests/disclaimers.test.ts` fails on
"no middleman", "no/zero dealer markup", "skip/cut out the dealer", "without a dealer"
and "you buy … from the factory/Champion" (comment lines skipped); all three shapes were
injected and caught.

# Lighthouse 2026-09-28: the gray text token failed AA, and pages nested <main>

A mobile Lighthouse run on `/` scored Performance 98 / Accessibility 97 / Best
Practices 100 / SEO 100. Every accessibility failure was one of two things, and an
axe sweep of ~100 pages found the same pairings repeated sitewide:

- **`--color-gray` was slate-500 (#64748b)**: 4.44:1 on cream, 4.03:1 on
  cream-dark — under 4.5:1 on the backgrounds most body copy sits on. It is now
  **#586579** (5.52 / 5.01 / 5.91 on cream / cream-dark / white). Light surfaces
  only; on charcoal use white with alpha.
- Two text tokens exist for the pairings that failed elsewhere:
  `--color-lime-on-dark` (green on charcoal; `--color-lime` is 2.66:1 there) and
  `--color-orange-text` (`--color-orange` is 3.05:1 on white — fine as a fill,
  fails as type). Faded text (`text-white/40`, `/70` on teal, `charcoal/50–60`,
  `text-gray-400`, `--color-gray-light` on white) was raised until it passed.
- Inline links in running text are underlined, not colour-only (axe
  `link-in-text-block`: teal vs charcoal is 2.66:1).
- **Only the root layout renders `<main>`.** Eleven pages opened their own inside
  it. `PageFooter` is an `<aside aria-label="Related resources">` and its crumb
  nav is "Page location" (pages with their own visible breadcrumb had two navs
  named "Breadcrumb"); `AnnouncementBar` is an `<aside>`.

`tests/accessibility.test.ts` holds the token contrasts and the single-`<main>`
rule. Individual element contrast still needs a browser — axe composites alpha
against the real background; source reading cannot.

Performance: hero images use `preload` + `fetchPriority="high"` (Next 16
deprecates `priority`, which preloaded **without** a fetch priority — the one LCP
check that failed). The header logo is `loading="eager"`, not preloaded, so it
does not compete with the hero. `experimental.inlineCss` was A/B-tested and gave
no measurable gain, so it is off. The "Legacy JavaScript" insight (~14 KiB) is
Next's own built-in polyfill module, which Turbopack always bundles; it is
unscored and cannot be removed from config.

Best Practices: `Cross-Origin-Opener-Policy: same-origin` added. An *enforced*
CSP with nonces is the remaining unscored "High" item; nonces force every page to
render dynamically (no static/ISR HTML), which would cost the performance score
it is meant to protect, so it is a deliberate non-goal for now.

# DealerTide review 2026-09-28: titles, page weight, and two checker false positives

DealerTide's automated review scored the site 88/100 with four findings. Two were
real, two were the checker's.

- **Titles over 65 characters — real, and much wider than its sample.** Every
  floor-plan title (~200 pages) and every blog post (~30) ran 70–160 once the
  layout's " | Factory Direct Homes" suffix was added. `src/lib/page-title.ts`
  now builds them: `fitTitle()` takes candidates from most to least descriptive
  and returns the first ≤ 65 as an **absolute** title. Plans: name — beds/baths
  Champion type, Auburn IN → drop the place → drop the brand → drop the type.
  Posts: headline + brand → headline → subject (before the colon) + brand →
  subject; the H1 keeps the full headline. `generateMetadata()` in `seo.ts`
  keeps the brand suffix only when it fits. `tests/page-title.test.ts` runs the
  ladder over the longest CMS names and every published post. When adding a page
  with a hand-written `metadata.title`, keep title + 23-char suffix ≤ 65.
  Post meta descriptions go through `fitDescription()` (same file, 160 chars):
  62 of 75 excerpts ran 161–236 on 2026-10-08 and were cut off mid-sentence in
  results. Whole sentences when they fill the snippet, otherwise a word-boundary
  cut with an ellipsis; the excerpt itself still feeds the cards and Article schema.
- **HTML over 600 KB — real.** `/floor-plans` was 1.2 MB and `/homes-on-sale`
  800 KB, almost all of it repetition: ~2 KB of utility classes per card (now
  `.fp-card*` / `.fp-compare*` in `globals.css`, same styles), and srcsets that
  repeated the full Supabase URL ten times per image. Catalogue photos now render
  through `/fp/<key>` — a same-origin rewrite to the bucket (`src/lib/image-src.ts`,
  `next.config.ts`) — and `deviceSizes` drops 2048/3840, which no image is shown
  at. Only the *display* src is short: sitemap `<image:loc>`, og:image and JSON-LD
  keep the canonical Supabase URL. The sale table's 64px thumbnails were
  `fill` + `sizes="64px"`; next/image only parses `vw` in `sizes`, so each listed
  every width up to 1920. Fixed-size thumbnails list 1x/2x. The grid's client
  props no longer carry the unused `title` and use short image paths.
  **Measured live after that pass: `/homes-on-sale` 796 → 516 KB, `/floor-plans`
  1,214 → 810 KB — still over.** Two things only production showed: Vercel adds a
  38-character `&dpl=<deployment id>` to every *same-origin* optimiser URL (so
  moving photos to `/fp/` grew each srcset entry back), and next/image always
  emits every configured width. Floor-plan cards now render through
  `CatalogueImage` — a plain `<img>` with a **three-width** srcset (640/828/1080)
  of the same `/_next/image` URLs, no `dpl` tag — and `gridPlan()` in
  `floor-plans/page.tsx` sends the grid only the fields it reads. The page's
  ItemList schema is rendered by `FloorPlansGrid` from its props, because
  anything a *server* component renders is serialised a second time into the
  RSC payload. Verified on production before this pass: `/_next/image?url=/fp/…`
  answers 200 `image/webp`, so the rewrite works through Vercel's optimiser.
- **"No local business markup" — false positive.** The node (address, geo,
  hours, areaServed) was on every page, typed `["MobileHomeDealer",
  "RealEstateAgent", "HomeAndConstructionBusiness"]`, all LocalBusiness
  subtypes. The checker matched the literal string. `BUSINESS_TYPES` now names
  `LocalBusiness` too, which costs nothing.
- **"Render-blocking script" — false positive, not fixable in config.** The only
  head script without async/defer is Next's `<script noModule>` polyfill, emitted
  unconditionally by `app-render.js`. A browser that supports ES modules — every
  browser since 2018 — never downloads a `nomodule` script, so it blocks nothing.

# PageFooter is lazy, because it carries every blog post

PageSpeed on 2026-09-29 scored `/` at 93 (LCP 3.2 s) against 98 the day before.
The largest first-party script on every page was ~235 KB raw / ~67 KB compressed
of **blog post HTML**: `PageFooter` is a client component (it needs
`usePathname`), it imports `sitePages` from `src/lib/pages.ts`, and the registry
is derived from `localBlogPosts` — bodies and all. Every new post made every
page heavier; five were added on each of 2026-09-28 and 2026-09-29.

The root layout now renders `DeferredPageFooter`, which `React.lazy`-loads
`PageFooter`. It is still server-rendered (the cards, crumbs and the
BreadcrumbList schema are in the HTML), but its chunk is requested after
hydration starts instead of before the LCP image. Verified in a browser: footer
present, crumbs correct per page, no hydration errors. `tests/bundle-weight.test.ts`
fails if the layout imports `PageFooter` directly again.

Measurement caveat, learned the hard way: local Lighthouse (simulated, Moto G /
slow 4G) matched PageSpeed's 93 closely, but five runs of *identical* code
spread 80–96, and four variants (baseline, no font preload, lazy footer, the old
`priority` prop) all landed at a median of 91–92. Run-to-run noise is larger
than any of these changes, so do not read one PageSpeed run as a regression or
a win — take the median of three or more. Font `preload: false` measurably
**hurt** FCP (1.22 → 1.54 s) and was not kept.

# The consent banner is in the server HTML, because it was the mobile LCP

PageSpeed mobile on 2026-09-29 scored `/` at 86 with LCP 4.0 s, and the LCP
element was the consent banner's paragraph, not the hero. The banner was absent
from the HTML (server snapshot `false`) and mounted after hydration, so ~all of
its LCP was "element render delay" waiting on the JS. It is now rendered on the
server for everyone (`getServerNeedsPromptSnapshot()` → `true`) and paints in the
first frame. `CONSENT_PREPAINT_SCRIPT` (inline in the root layout's `<head>`)
sets `data-consent-answered` on `<html>` before paint for a visitor who has
answered or sends GPC, and `globals.css` hides `#consent-banner` under it, so a
returning visitor sees no flash; hydration then removes the element.
`subscribeConsent()` keeps the attribute in step afterwards, which is what lets
"Cookie preferences" re-open the banner. Nothing visitor-specific is in the
cached HTML and the homepage stays static. Reading the consent cookie with
`cookies()` in the layout was rejected for the same reason as CSP nonces: it
makes every page dynamic. Analytics gating is unchanged — it still uses
`getServerConsentSnapshot()` (`false`).

Measured locally with Lighthouse mobile using `--throttling-method=devtools` and
the hero image blocked (the one setup that reproduces production's LCP element):
LCP 3.4 s → 1.8 s, score 86 → 92–94, three runs each. The default *simulated*
throttling does not show the gain on localhost: every script finishes before the
first frame there, so Lantern attributes all the JS to LCP whatever paints
first. Check the observed timings (`metrics` audit: observed LCP = observed FCP
after the change) before concluding a render-path change did nothing.
`tests/consent-banner.test.ts` runs the pre-paint script against
`resolveConsent()`'s cases (answered, GPC, expired, wrong version, blocked
storage).

Two other suggestions from the same audit were checked and are already settled
above: `experimental.inlineCss` (A/B-tested, no gain, off) and the "Legacy
JavaScript" polyfills (Next's own built-in module; a `browserslist` entry does
not remove it).

# The business-node guard walked the generators; the violation was in a component

Kyle reported local-markup errors for a missing address on multiple pages
(2026-09-30). Crawling all 168 sitemap routes and parsing every ld+json block
found **no LocalBusiness node missing an address** — that specific error was
not reproducible. What it did find was the same family of defect one level
over: **184 nodes carrying our name with no `@id`**.

- the `WebSite` node from `structuredData.website()`, on all **168** pages
- anonymous `Organization` `author` *and* `publisher` on the **8** guide pages,
  hand-written inside `GuideMeta` rather than taken from a generator
- `HomeVideo`'s `publisher`, found only by the new source scan

`structuredData.article()` had been correct the whole time — it sets the
canonical `@id`. `GuideMeta` never called it; it inlined its own Article
schema. That is why every existing guard missed this: `tests/structured-data.test.ts`
walks the output of `structuredData.*`, and a node typed out in a component is
invisible to that walk. **A guard that only inspects the generators cannot
prove anything about the page.**

Fixed by giving every one of them a helper:

- `publisherRef()` (`src/lib/seo.ts`) — `businessRef()` plus the `logo` Google
  wants on a publisher, so the node merges on `@id` *and* validates standalone
  with an address. Used by `article()`, `videoObject()` and `HomeVideo`.
- `GuideMeta` now calls `structuredData.article()` instead of inlining.
- The `WebSite` node gets its own `@id` (`/#website`) — it is a genuinely
  different entity from the business — and names the business as its
  `publisher` via `businessRef()`, so the two are linked rather than two
  unrelated nodes sharing a name.

Two new guards, both injection-tested by reintroducing the exact bug:

- a **source scan** that fails when any file hand-writes an
  `Organization`/`LocalBusiness` literal carrying the business name without an
  `@id` or a `…Ref()` call. This is the one that would have caught `GuideMeta`,
  and it found `HomeVideo` immediately.
- the `WebSite` node must carry its own `@id` and a publisher ref with an
  address.

**When a crawler reports a structured-data problem, crawl every route and parse
the blocks before believing or dismissing it.** The reported symptom (missing
address) was not present; the underlying disease (unidentified duplicate nodes
carrying our name) was, on every page of the site. Check the compare-audits
file for the real crawl timestamp too — Semrush export dates are not crawl
dates, and a stale export describes a site that no longer exists.

# Lighthouse 2026-10-06: the homepage's #418 came from ISR, not from the code you can see

A mobile Lighthouse run (Performance 92, Best Practices 96) logged `Minified React
error #418 (HTML)` on every homepage load. It **cannot be reproduced locally** — not in
`next dev`, not with `next build && next start`, not with Lighthouse's user agent, a
foreign time zone or locale, or a clock moved forward. It was found by replaying
production's own HTML and chunks in Chromium (fetched through the Vercel MCP, served
with Playwright route interception), which threw #418 the moment PageFooter's lazy chunk
hydrated.

- **Cause:** when Vercel regenerates `/` under ISR, the server render sees
  `usePathname() === "/index"`. PageFooter returns `null` on `/`, so it rendered a
  "Home › Index" trail **and a BreadcrumbList naming `/index`** (a URL that 404s) into the
  cached homepage; every browser sees `/`, renders nothing, and React discards the
  boundary. The locally built page is correct because the build-time prerender sees `/`.
- **Fix:** `canonicalPathname()` (`src/lib/canonical-pathname.ts`, import-free on purpose)
  maps `/index` to `/`. PageFooter and DeferredPageFooter both use it. Never branch on the
  raw `usePathname()` value in anything that renders on the server.
- **DeferredPageFooter now skips `/` entirely**, so the homepage no longer downloads the
  footer chunk — the registry plus every post's HTML, ~73 KB raw, an 82 ms long task — to
  render nothing. `tests/bundle-weight.test.ts` keeps the wrapper free of `@/lib/pages`.
- **HomeSections is a server component.** Only `GetPricingButton` and `TrackedPhoneLink`
  (`src/app/HomeSectionIslands.tsx`) are client islands; the ~400 lines of static cards,
  stats and copy no longer hydrate. FadeIn/StaggerContainer/AnimatedCounter/MagneticButton
  are still client components wrapping server children.
- `experimental.inlineCss` was A/B-tested **again** (3 runs each) now that the hero is the
  LCP element: LCP 3.4–3.5 s vs 3.3 s without, TBT 140–170 ms vs 40–60 ms. Still off.
- Measured locally (Lighthouse 13 mobile, simulated, median of 3, `next start`): main
  91 / LCP 3.5 s / TBT 55 ms → this change 95 / LCP 2.9 s / TBT 40 ms. Local simulated
  LCP runs high (observed LCP is ~0.2 s); compare runs, do not read the absolute number.
- Not fixable from config, already settled above: the ~14 KiB "legacy JavaScript"
  polyfill module, and the floor-plan card "image larger than displayed" insight, which
  compares against CSS pixels and would have us serve blurry images to every real phone.

# Competitor review 2026-10-08: type pages, an FAQ hub, and county towns in titles

A research pass over the local dealers that compete for our searches — Champion Homes
Center (Topeka), Fahl Homes (Warsaw), Clayton Homes Factory Direct of Garrett, Factory Expo
(Nappanee) and Home Nation — found them ranking with page types we did not have. Semrush
had no API units that day and competitor sites could not be fetched from the sandbox, so
the evidence was search-result listings, not volumes; rerun with Semrush units for numbers.

- **`/double-wide-homes` and `/single-wide-homes`** (`src/components/HomeTypeLanding.tsx`):
  the live catalogue filtered by `isMultiSectionHud` / `isSingleSectionHud`
  (`src/lib/grid-plan.ts`, modular twins excluded). The hero figures — plan count, widths,
  square feet, bedrooms — are computed from the plans, never typed. Every footer "Home Types"
  link used to point at `/floor-plans`; they now point at these pages. The disclaimer guard
  follows the delegation: `HomeTypeLanding` renders `SpecsDisclaimer` for both pages.
- **`/faq`** gathers `commonFAQs` under one URL with a single FAQPage node, linked from the
  footer, with `NoRecommendationNotice` under the lender answers.
- **County pages name their main town** (`seat` in `county-pages.ts`) in the title and H1 —
  "Manufactured Homes in Warsaw & Kosciusko County, IN" — for the ten counties whose town has
  no location page of its own. Allen, DeKalb, Noble and Steuben are left alone so their
  county page never competes with the Fort Wayne, Auburn, Kendallville or Angola pages.
- **`/locations/auburn` still said "just 20 miles from the Champion factory".** The
  `disclaimers.test.ts` distance guard reads line by line and the sentence wrapped between
  "20" and "miles". Now 30, and "buy factory-direct" became "we order every home from
  Champion's Topeka, IN plant".

Not done, and why: Ohio/Michigan county pages (need Kyle to confirm which counties he
delivers to), a Fort Wayne modular page (AGENTS.md keeps modular in the guides), and model
codes in plan titles (the `fitTitle` ladder already leads with the plan name).

# Semrush 2026-10-09: the markup error is counted per business node, not per page

The crawl reported **65 "structured data that contains markup errors" across 45
pages** — 1 on most, 2 on twenty. Crawling the built site and counting nodes
gave the rule in one line: **the count equals the number of nodes carrying the
full identity.** All 45 pages agreed, with no exceptions, once the twenty
duplicate-node pages were accounted for. That is what a crawler finding looks
like when you measure it instead of reading it: the number of *pages* was never
the signal.

Two halves, both now closed:

- **Twenty pages published the identity node twice.** `structuredData.localBusiness()`
  existed only to be spread into a page's own block (`{...structuredData.localBusiness(),
  areaServed: …}`), which restated every field under the same `@id`. Both copies
  validate on their own, so no schema checker objects — Semrush simply counted the
  node's error once per node. `businessAreaRef(area)` replaces the pattern: the
  canonical `@id`, an address and the page's geography, nothing else.
  `structuredData.localBusiness()` is **gone**, and its granular county/city
  footprint moved into `businessJsonLd()` as `AREA_SERVED`, so the one canonical
  node now carries all 24 areas on every page instead of three States. The
  stragglers the first pass missed were `/contact-us` (`mainEntity`) and the five
  county pages on `LocationPageTemplate` — both hand-wrote
  `const { "@context": _ctx, ...node } = businessJsonLd()`.
- **The error inside the node is `foundingDate`.** It was `"2024-11"`, and
  schema.org's `Date` is `xsd:date`, which takes `YYYY-MM-DD` only — the node's
  one reduced-precision date value, and the only field in it that a schema-level
  validator can reject (schema.org declares no required properties, so a
  required-field complaint is Google's, not schema.org's). `BUSINESS.foundingDay`
  now holds the schema value and is **empty**, so `businessJsonLd()` omits the
  property. It is empty because nobody has given us the day: Kyle says November
  2024, the Google listing said 21 September, and an invented `2024-11-01` would
  be a third answer. Set `foundingDay` to `"2024-11-DD"` and it publishes again.
  `BUSINESS.foundingDate` ("2024-11") is unchanged and still drives the prose.

`tests/structured-data.test.ts` holds both: a source scan that allows
`businessJsonLd` only in `src/components/JsonLd.tsx` (the root layout's one
emitter) — comments are stripped first, because the fix left prose naming the
helper in three files — and a check that any published `foundingDate` is a full
calendar day inside the month the rest of the site cites. Three violations were
injected and confirmed caught (a page spreading the node, a reduced-precision
day, a day in the wrong month).

**The validator is not reachable from the sandbox** (`validator.schema.org`
answers 403 CONNECT, as does every other outbound host), and
`structured-data-testing-tool` from npm cannot parse a multi-type `@type` array,
so it reports our node as one opaque failure. The usable method is the one above:
crawl the built site on `next start`, parse every `application/ld+json` block,
count nodes, and correlate against the crawler's own per-URL numbers.

## The other four findings from the same export

- **Broken external links (42 across 25 pages)** — **fixed 2026-10-19.** The
  arithmetic pinned it first: per-page broken counts against each page's actual
  external links solve exactly to `https://www.indianamha.org/` (22 pages),
  `https://www.naco.org/resources/manufactured-housing` (15),
  `https://www.consumerfinance.gov/housing/manufactured-housing/` (2),
  `https://www.planning.org/knowledgebase/manufacturedhousing/` (1), one link on
  `/about` and one on `/financing`. 22+15+2+1+1+1 = 42. `/faq` was the key: 1
  broken out of 1 external link, which names consumerfinance.gov outright.
  **`WebSearch` is the way to check an outbound URL from here.** Every HTTP
  client in the sandbox is refused — `curl` gets 403 CONNECT and `WebFetch`
  cannot even resolve DNS — but the search tool runs server-side and returns a
  live index of the host, which is enough to tell a retired path from a current
  one. That is how each of the six was confirmed dead and each replacement
  found: HUD retired its whole `/program_offices/` tree in the site rebuild
  (`/hud-partners/manufactured-home` and `…-resources` now), CFPB and NACo have
  no such landing page, APA moved the topic into its publications library, and
  the Indiana association publishes at `imharvic.org`. The `in.gov/dhs` URL was
  already the current full path and was left alone.
  Two rules that survived the pass. **Do not swap a URL you cannot evidence** —
  replacing a working link with a broken one is the same defect, which is why
  `content.naic.org/consumer.htm` and `michigan.gov/lara/bureau-list/bcc` were
  left as they are: the arithmetic never accused them, and a better-looking
  replacement is not a reason to touch a link that works. And **a search
  snippet's age is not a date** — it reports index age, not publication. It said
  HUD's current page was "roughly 18 years" old. Never read `uploadDate` or
  `foundingDay` off one.
  `tests/citations.test.ts` fails if any of the six dead URLs returns to `src/`.
- **Pages with only one internal link (9)** — a partial-crawl artifact. Semrush
  reached 49 of the sitemap's 216 URLs; the nine pages have 2–7 inbound internal
  links each when counted against the whole site.
- **Low text to HTML ratio (42)** and **Content not optimized (2)** — already
  settled above: inherent to a React/Next app shipping an RSC payload beside the
  markup.

# Supabase security 2026-10-10/11: a live lead-PII leak, and four advisor findings

Four Supabase advisor findings and one Lighthouse finding were closed over two
days. One of them was not a hardening exercise — it was an open door.

**`public.lead_attribution_report` was serving every lead to the anon key.**
The view was `SECURITY DEFINER` (it ran as `postgres`, which bypasses RLS) and
Supabase's default public-schema grants had given `anon` every privilege on it.
Measured on the live project: with the anon key **that ships in the page
source**, `anon` read **0 rows from `public.leads` directly and all 52 through
the view** — `full_name` and `contact_info` included — and could UPDATE and
DELETE through it, because a single-table view is auto-updatable. The fix needs
**both** halves, and either alone leaves the hole open: `security_invoker = on`
so the view runs as the caller, **and** `revoke all … from anon`.
`20260920_lead_attribution.sql` now creates the view that way inline, so
re-applying the migration set cannot recreate it;
`20261010_secure_lead_attribution_view.sql` is the repair for the live project.
`tests/attribution.test.ts` holds both clauses.

**`public.leads` had three policies that were literally `true`.** An
unrestricted anon INSERT meant a scripted PostgREST POST could write straight
to `leads`, bypassing the honeypot, the fill timer and Turnstile; the "staff"
SELECT and UPDATE policies admitted anyone merely signed in, not an admin.
Now: anon INSERT is `with check (false)`, and the staff pair require
`auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`.

- **Consequence: the durable lead copy MUST insert as the service role.**
  `service_role` is the only one of the three roles with `rolbypassrls`
  (verified: anon false, authenticated false, service_role true), so it is what
  makes `storeLead()` work at all now. `WRITE_KEY` in `src/lib/leads-store.ts`
  tries `SUPABASE_SERVICE_ROLE_KEY` first and the anon key only as a fallback;
  that fallback is now a **diagnostic, not a working second path** — it returns
  403 and throws, which `/api/leads` logs with PostgREST's own RLS message,
  deliberately louder than the "env vars not set" branch. Production has the
  service-role key set (`/api/health` → `supabaseServiceRole: true`), so lead
  capture was never interrupted. `tests/leads.test.ts` fails if anything puts
  the anon key first in that chain: an anon-first chain would lose **every**
  lead's durable copy while the visitor still saw "Lead received" and DealerTide
  still got its copy — precisely the silent loss `leads-store.ts` exists to
  prevent.
- `leads` now carries two SELECT and two UPDATE policies with identical admin
  expressions. Redundant but harmless — permissive policies are ORed. Collapse
  them when `DROP POLICY` works again.

**Nothing can be DROPped on the wired project. Not a policy — anything.**
Every `DROP` times out at 60 s while `CREATE` and `ALTER` return in
milliseconds. Use `ALTER` to reach the same end state: it is reversible in
place and leaves the object visible in the dashboard.

This entry said "cannot be executed through the agent's Supabase tooling" until
2026-10-14. **That was wrong, and it was my inference, not a measurement.**
Kyle ran the same `DROP POLICY` statements in the dashboard SQL editor and they
timed out identically. Two independent clients, one failure: it is server-side
and project-wide, and an agent-tooling story sent the next reader looking in
the wrong place entirely.

Then the scope turned out to be wider than "policies". A **`DROP TABLE` on a
table created seconds earlier** — no dependencies, no data, no other session
touching it, run inside `begin … rollback` so nothing persisted (verified
afterwards: 0 probe tables left) — **also timed out at 60 s**. So it is not
about policies, not about dependency scans, and not about contention on a busy
table.

Ruled out by measurement, so do not re-test these:

- **Not lock contention.** `ACCESS EXCLUSIVE` on `public.leads` was acquired in
  **6 ms**, with no long-running or idle-in-transaction backends.
- **Not a text-level gate on destructive SQL.** A `DO` block containing the
  literal phrase "drop policy" inside a `RAISE` ran instantly.
- **Not a full async-notification queue** (the classic cause of a blocking
  `NOTIFY`): `pg_notification_queue_usage()` returns **0**.

**The one structural asymmetry, still unproven.** `DROP` is the only command
class that fires `sql_drop` event triggers, and this project has two, both
owned by `supabase_admin` and enabled: `pgrst_drop_watch` and
`issue_graphql_placeholder`. `CREATE` and `ALTER` fire only `ddl_command_end`.
That is the right shape to explain the symptom — but it does not survive
reading the code: both function bodies are ordinary catalog work, and
`pgrst_drop_watch`'s `object_type` list **does not contain `policy`**, so a
`DROP POLICY` never reaches its `NOTIFY` at all. Treat this as a lead, not an
answer. **The real cause is still unidentified — do not write down a fourth
theory as fact.**

Settling it means disabling those two event triggers and retrying a drop, which
turns off PostgREST's schema-reload watcher on a live project. That is the
owner's call and a Supabase support question, **not something an agent should
do on its own**. Worth raising with support regardless: a project where no
object can be dropped cannot have a column, a stale table or a view removed.
**The ticket is written and waiting for Kyle to submit** —
`docs/supabase-drop-ticket.md` holds the paste-ready body with every
measurement; an agent session cannot file it, because `supabase.com` and
`api.supabase.com` are both refused by the sandbox network policy and the
Supabase MCP has no support-ticket tool. Re-verify before sending (the probe is
in that file): still reproducing 2026-10-19.
Also noticed while looking, and **not** a cause — the queue is empty — but odd
enough to write down: a PostgREST backend has held `LISTEN "pgrst"` idle for
**46 days**.

**`storage.floor-plans` allowed listing**, so its `floor-plans public read`
policy is now `using (false)`. Why that does not break a single catalogue
image, and the trap in it:

- The bucket is `public = true`, and Supabase's `/object/public/` endpoint
  **does not consult the `storage.objects` SELECT policy** for a public bucket.
  `next.config.ts` rewrites `/fp/:path*` to that endpoint, so every catalogue
  photo on the site uses it. Checked **before** touching anything, then
  confirmed after: a real key returned **200 `image/webp`, 23,322 bytes**.
- **The trap:** that policy being `false` is safe *only while the bucket stays
  public*. Flip `floor-plans` to private and every image on the site 404s at
  once — the grid, every plan page, the sale table, `<image:loc>` in the
  sitemap. If the bucket ever needs to be private, the policy has to be
  rewritten to an authenticated read in the same change, not afterwards.

**The backup project was the same door, left open.** `wmkidrlcwncrskyzynsn`
("FDHC Site") still carried all three original `true` policies on `public.leads`
until 2026-10-13. The section above tells you to treat it as a backup "until the
env vars are switched" — so a switch would have restored every hole the wired
project had just closed, silently. The same three `ALTER POLICY` statements were
applied there and its advisor now returns **zero findings**; it is actually
cleaner than the wired project, because it has no duplicate `Admins may…` pair
to collapse. **Whenever a security change lands on the wired project, apply it
to the backup in the same pass** — a backup you would promote in an emergency is
the worst place to keep a known hole. Three things made that pass smaller than
expected, all measured first: its `leads` held **0 rows** (so no PII was ever
exposed), its `storage.objects` has **no policies at all** (RLS on with no
policy is already deny-all, so there was no bucket change to make), and it has
no `lead_attribution_report` view, so the SECURITY DEFINER leak never existed
there.

**Still the owner's to do:** leaked-password protection (HaveIBeenPwned
checking) is an Auth **dashboard toggle**, not SQL, so no migration can set it.
Kyle set it on 2026-10-13 and **it did not take**: the advisor still returned
`auth_leaked_password_protection` WARN when re-read on 2026-10-19. The advisor
reflects a real change within the same session, so a persisting WARN means the
switch is still off — almost always the **Save** button, which the toggle needs
and a flip alone does not trigger.
It is also **not reachable from an agent session**, and this was tested rather
than assumed on 2026-10-12: there is no auth-config tool in the Supabase MCP
set; the Management API (`PATCH /v1/projects/{ref}/config/auth`,
`password_hibp_enabled`) is refused by the sandbox network policy
(`api.supabase.com:443` → gateway 403 to CONNECT); the Supabase CLI is not
installed and the repo has no `supabase/config.toml` to push; and the `auth`
schema has 27 tables, none of them a config table, because cloud GoTrue config
lives outside the database. The page is
`/dashboard/project/<ref>/auth/providers?provider=Email`, the org is on the
`pro` plan so the control is present, and the switch needs its **Save** button —
a flip alone does not persist. The advisor reflects such changes promptly (it
picked up the policy narrowing within the same session), so if
`auth_leaked_password_protection` still reads WARN, it genuinely has not taken.
The remaining `rls_enabled_no_policy` INFO findings on `dealertide_inventory`,
`dealertide_sync_runs` and `media_migrations` are **deliberately left alone**:
RLS on with no policies is deny-all, which is the safe state. Adding policies
there would open access, not close it.

# The Google Maps embed is consent-gated, and the opt-out snapshot is a trap

Lighthouse Best Practices on production `/contact-us` reported **30
third-party cookies** — `NID`, `__Secure-3PSID`, `__Secure-3PAPISID` and the
rest — set by the Google Maps `<iframe>` on the default load, before any
visitor accepted anything. `src/components/LocationMap.tsx` now renders a pin,
the `<address>` and a "Show map" button, and only mounts the iframe once the
visitor has affirmatively accepted or clicked the button. Verified across five
consent states: unanswered (0 Google requests), click (1), accept + reload (1),
GPC (0).

**Gate on `getConsentGrantedSnapshot()`, never `getTrackingAllowedSnapshot()`.**
`resolveConsent()` is deliberately **opt-out**: with no stored answer it returns
`allowed: true, needsPrompt: true`. So the first version of this component was a
**silent no-op** — it gated on the opt-out snapshot, which is `true` for a
visitor who has not replied, and the iframe rendered for everyone exactly as
before, one hydration tick later. `getConsentGrantedSnapshot()` requires a
stored `"granted"` and honours GPC. The two functions read almost identically
at a glance; that is the whole hazard.

**Measurement trap:** the iframe is `loading="lazy"`, so counting network
requests says "no Google requests" whether the element is in the DOM or not.
Assert on the **DOM** — is the iframe there — not on request counts. That is
what caught the no-op.

**The embed is the standard keyless Google Maps iframe since 2026-12-05**
(`MAP_EMBED_SRC` in `LocationMap.tsx`, built from `BUSINESS`): the showroom
pin with Google's own listing card and directions link, no API key and no
Google Cloud billing. From 2026-11-30 it had been Kyle's Locator Plus map, a
Quick Builder page that runs on a Maps Platform API key and the Places API; by
2026-12-05 it showed every visitor "Oops! Something went wrong. Failed to load
data about the specified Place", and Kyle asked for a map that needs no paid
API. Same gate, same component, on `/`, `/contact-us`, `/showroom` and
`/locations`. Do not bring back a keyed embed (Locator Plus, the Maps Embed
API or the Maps JavaScript API); the test fails on all three. Drive distance
is the "Get Directions" link beside every map.

`tests/consent-banner.test.ts` guards it: only `LocationMap.tsx` may embed the
Maps iframe, no file may embed a keyed Google map, `LocationMap` must not read the opt-out snapshot, and
`getConsentGrantedSnapshot` must require stored `"granted"` and honour GPC.

Settled in the same pass and not worth re-litigating: the Clarity console
`TypeError` is inside Clarity's own bundle; an enforced CSP with nonces is
still the deliberate non-goal recorded under the 2026-09-28 Lighthouse section;
and `vercel.live/feedback/feedback.js` is **absent from production HTML** (0
occurrences) — it comes from the Vercel Toolbar in a logged-in session, not
from site code, so it is not a cache-lifetime finding to fix.

# Local citations: one NAP, generated, and two numbers that are not interchangeable

`npm run citation-nap` (`scripts/citation-nap.ts`) prints the canonical name,
address, phone, hours and four descriptions capped at 80 / 160 / 250 / 750
characters, all derived from `src/lib/business.ts` so a directory listing can
never drift from the site. It **exits non-zero if any description outgrows its
cap**, because a silently truncated listing is worse than a missing one.
`docs/local-citations.md` holds the prioritised registry list.

Two traps when filling a listing in, both easy to get wrong:

- **The voice line and the texting line are different numbers** (see "Calls and
  texts go to two different lines"). `BUSINESS.telephone` is the number that is
  dialled and belongs in every phone field; `BUSINESS.smsNumber` goes **only**
  in a field that is explicitly for SMS.
- **The address has one spelling:** `1211 IN-8`, the form the Google Business
  Profile uses (Kyle, 2026-10-14; the site said `1211 State Road 8` until then).
  Not "State Road 8", not "IN SR-8", not "State Rd 8". NAP consistency is the
  whole point of the exercise — a second spelling splits the entity. Prose may
  still say the showroom is "on State Road 8"; only the address itself is fixed.
- **1211 W 7th St is not our building** (Kyle, 2026-10-14), yet MapQuest and
  Yahoo Local list us there. Those listings are tracked in
  `docs/local-citations.md` as fix-first.

Accounts could not be created from the agent sandbox, so the registry
submissions themselves are Kyle's to do; the generator exists so that every one
of them carries byte-identical details.

# Search Console 2026-10-12: 66 dead URLs, and a Product on every page

Read from the live Page indexing and Product snippets reports, then checked
against production the same day.

- **404s.** 68 of the 75 URLs checked still answered 404 and six more 301'd
  through an older pattern rule into one. `src/lib/search-console-redirects.ts`
  holds a 301 for each, and `next.config.ts` spreads it **first** — the
  `/brands/…/Sectionals/:slug` and `/special-plans/details/:slug` patterns
  otherwise catch some of them and send them to a URL that does not exist.
  66 are `dutch-aspire-*` plan pages that stopped rendering; each destination is
  the `aspire-*` page with the same Champion model code, read from the live
  sitemap (all 66 matched exactly one). The other 44 `dutch-aspire-*` URLs, which
  still rendered from the repo data files as unlisted duplicates of the CMS page,
  were 301'd the same way on 2026-10-13 at Kyle's request (`LIVE_DUTCH_ASPIRE`;
  the two `/floor-plans/woodward-28xx` legacy redirects were repointed so they
  stay one hop). The test fails if a `dutch-aspire-*` slug in the data files has
  no 301. Family-name pages (`/floor-plans/warren`) land
  on the shortest current plan in that family; change the pick in `FAMILY_PAGES`
  if a different length should be the landing page.
- **Product snippets.** Every item in the report was named "Champion
  manufactured and modular homes" — not a plan. It was the `makesOffer` →
  `itemOffered` Product inside `businessJsonLd()`, which the root layout renders
  on every page. It is now a `Service`. The plan page's own Product was already
  correct (emitted only with a price). `tests/structured-data.test.ts` fails if
  the business node carries a Product without offers, review or aggregateRating.
- **hreflang removed.** "Page with redirect" (204) is almost entirely `?lang=es`
  / `?lang=my` URLs, and every page was the reason Google crawled them: each
  published hreflang alternates at those URLs, which render English on the
  server and canonicalise to the plain URL. All `languages:` alternates and
  `languageAlternates()` are gone (the root layout's copy pointed every page
  that set no alternates of its own at the *homepage's* `?lang=` URLs). The
  language switcher still works for visitors. Add hreflang back only when a
  translation renders on the server at its own URL.
- **Sitemap gaps.** `/champion-homes` and `/design-your-home` rendered and were
  indexable but were not in `sitePages`, so `sitemap.xml` never listed them.
  `tests/indexing.test.ts` fails on any static page route missing from the
  registry, and on any `languages:` / `?lang=` in `src/`.
- **Not code:** the 18 "Google chose different canonical" rows are Paramount
  pages last crawled before their 301s shipped. They clear on recrawl.

# Competitor review 2026-10-13: link the town pages, say "mobile homes", stop saying "exclusive"

Full findings and Kyle's to-do list: `docs/competitor-research-2026-10-13.md`.

- **Nothing outside `/locations` linked a town page** — not the homepage, not
  the footer — while Fahl Homes (Warsaw) ranked for "manufactured homes Auburn
  Indiana" with its own Auburn page and we were absent from every Fort Wayne
  search. `src/lib/service-area-links.ts` now feeds the footer (every page) and
  the homepage "Areas we serve" block; `tests/indexing.test.ts` fails if a link
  there is not a registered page.
- **"Mobile homes" is the word buyers and every competitor use.** Key titles
  (Fort Wayne, Auburn, Kendallville, single/double wide) now carry "Mobile &
  Manufactured". The homepage FAQ explains the June 15, 1976 HUD-code line.
- **We are not the "exclusive" Champion dealer** — Fahl sells the same Aspire
  line. Say "authorized Champion dealer" and "Champion is the only builder we
  sell". `/about` also lost an unsupported "better pricing than dealers who
  split focus" claim.
- **Do not answer Fahl / Home Nation with another batch of town pages.** The
  site added ~75 town posts and county pages in seven weeks, and Google's
  September 2026 spam update (from 2026-09-24) targets scaled place-name
  content. Strengthen and link what exists; reassess with Search Console data.

# More calls and showroom visits (Kyle, 2026-10-13)

Kyle's priority is phone calls and lot visits over raw traffic. His facts: the
Auburn lot has **walk-through Champion model homes**, and **appointments are
preferred** so someone is free to show the buyer around (walk-ins are not
refused, but the site asks people to book or call ahead).

- `/showroom` is the visit page: hours and address read from `BUSINESS`, the
  consent-gated `LocationMap`, `DIRECTIONS_URL`, a four-question FAQ (FAQPage
  schema), and `ShowroomVisitButton`. Never retype hours or the address there.
- `ShowroomVisitButton` (`src/components/QuoteModal.tsx`) opens the same dialog
  as the floor-plan "Schedule a Lot Visit" and posts to `/api/leads` with
  `source: "Showroom Visit"`. Visit mode asks for a best day to visit in
  addition to the buying timeline, and puts it in the message.
- `DIRECTIONS_URL` (`src/lib/business.ts`) is the one Google Maps directions
  link; the phone action bar now carries Call / Text / Directions / Quote.
- Links to `/showroom`: header (desktop at `xl` and up only, mobile menu
  always), footer, a homepage band, and the CTA of every location template.
  The desktop header already overflowed at 1024px before this change (the
  phone button sits past the viewport edge); that is a separate fix.

# Search Console 2026-10-14: ?lang= URLs, /index and the PDF 404

Kyle's developer handoff (Page indexing: 272 indexed, 608 not) asked for four
code changes. What shipped, and the two places the handoff was adjusted:

- **`?lang=` now 308s to the clean URL** in `src/proxy.ts` (this Next version
  calls middleware `proxy.ts`; there is no `middleware.ts`). The handoff said
  "the site has no language switcher" — it does, in the header. It keeps the
  choice in the `NEXT_LOCALE` cookie, and `?lang=` was only ever an arrival
  link, so the proxy **sets that cookie before redirecting**: a visitor who
  follows `/about?lang=es` still gets Spanish. The matcher runs the proxy only
  on requests that carry `lang` (plus `/admin`), so ordinary page loads never
  invoke it. `tests/lang-param.test.ts` covers the redirect, the cookie, the
  pass-through and the matcher.
- **`/index` → `/`** (308). It served a 200 copy of the homepage. The redirect
  matches the request path only; the homepage's ISR render, which Next names
  `/index` internally (see the 2026-10-06 Lighthouse section), still answers
  200 — checked on `next start`.
- **`/special-plans/details/features/:file*` → `/resources`** (308). A rule for
  the 2024 Aspire Sectional Standards PDF already existed, but it named the
  file with literal spaces, so the real `%20` request never matched, and it
  was `permanent: false`. Nothing in `src/` links the PDF any more. No
  temporary redirect remains in `next.config.ts`; the test fails if one is
  added.
- **Not done: `Disallow: /*?lang=` in robots.txt.** A URL that robots blocks
  cannot be fetched, so Google would never see its 308 and the old URLs would
  sit in the report as "blocked by robots.txt" instead of clearing. The
  redirect is the fix; blocking would hide it.
- **Not code: the `www` 307.** `www.factorydirecthomescenter.com` is not a
  domain on the production project; its CNAME points at Vercel, so it is
  attached elsewhere — most likely the second project on the `avabotfdhcs`
  team, which the agent's token cannot read (403). Kyle sets it to a
  permanent redirect in that project's Settings → Domains.

# Floor-plan pages publish one schema graph, and the Product waits for a price

Until 2026-10-15 `/floor-plans/[slug]` shipped four unlinked ld+json blocks — a
`Product` (only when a numeric price existed, i.e. never), a
`SingleFamilyResidence`, a `BreadcrumbList` and the `FAQSection`'s `FAQPage` —
plus the layout's business and website nodes. `src/lib/plan-schema.ts`
(`buildPlanGraph`) now renders **one** block with a single `@graph`, every node
anchored on the page URL: `#product` (the home: name as
"<brand> <name> (<model>)", or just "<brand> <model>" for the many CMS rows
whose name *is* the model number; plain-text description — CMS `description`,
else the hand-written `floor_plan_html`, else the generated opening paragraph;
every image; bedrooms, bathrooms, `floorSize` in FTK; width/length in feet,
series and plant as `additionalProperty`; `mainEntityOfPage` → `#webpage`),
`#breadcrumbs` (Home › Floor Plans › Series › Home — the
series crumb is why this page, not `PageFooter`, builds the trail), `#faq` (the
plan's own questions; `FAQSection` renders with `showSchema={false}` there)
and `#webpage` (isPartOf `#website`, breadcrumb → `#breadcrumbs`, mainEntity →
`#product`). Verified on `next start`: a plan page carries exactly three
ld+json blocks — business, website, graph.

- **The Product type and the Offer are gated on a numeric price.** Google
  requires `offers`/`review`/`aggregateRating` on every Product and a `price`
  on every Offer, prices are hidden site-wide while `SHOW_PRICES` is off
  (`api-content.ts`, `supabase-content.ts`), and a price in markup that the
  page does not show is a merchant-listing violation as well as a breach of
  the no-dollar-figure rule. So today the node is `["SingleFamilyResidence"]`
  with no Offer, which is what the page published before: the model number is
  its `identifier` and the maker a "Manufacturer" property, because `sku`,
  `mpn`, `brand` and `manufacturer` are Product properties and do not belong
  on a residence. **Flip `SHOW_PRICES` and the same node becomes
  `["Product", "SingleFamilyResidence"]`** with `sku` (our slug), `mpn`
  (Champion's model number), `brand`, `manufacturer` **and the full Offer** —
  `#offer`, USD price, `priceValidUntil` = next December 31, `NewCondition`,
  availability, seller — and the Product rich result qualifies with no further
  code change. That flip is Kyle's call.
- **Availability is `PreOrder`**: every home is built to order. `onLot` turns
  it into `InStock` for a home standing on the Auburn lot, but nothing in the
  catalogue records which plans those are (the DealerTide feed is staged, not
  imported), so the page never sets it. Feed it from data, never by hand.
- **The seller is `businessRef()`**, the canonical `#business` node. The brief
  for this change asked for a `LocalBusiness` stub under a new
  `/#dealership` id; that would publish a second business with our name, the
  defect `business.ts` exists to prevent, and `tests/structured-data.test.ts`
  would fail it.
- `SingleFamilyResidenceSchema` is gone from `JsonLd.tsx`; `WEBSITE_ID` in
  `seo.ts` is the one spelling of the site node's id.

`tests/plan-schema.test.ts` holds the graph shape, the price gate (no
`price` key, no `$`, no "Call for pricing" in the markup while hidden; a
complete Offer when a price exists), the seller rule, the Decatur/Topeka
split, and a source guard that the page renders exactly one
`<StructuredData>` with `FAQSection`'s schema switched off.

# Code-named singles stay code-named: Champion gives them no family name

Kyle asked (2026-10-16) whether naming the homes would help local SEO. Measured
first: 42 of the 172 active Aspire plans (all single-wides) and 0 Prime plans
have a CMS `name` that is just the model code, so their titles read
"1676H32107 — 3 Bed 2 Bath Champion Single Wide Home, Auburn IN". Only one of
the 42 had a family name anywhere in the repo data (the old
`dutch-aspire-westbrook-1676h32107` slug), and nothing in the DealerTide feed
names them.

Then every one of their sales sheets was read (`docs/sheet-text-edge-function.md`
is how): **all 41 sheets with a text layer title the home by model code, box
size, bed/bath count and "LITERATURE PLAN", with no name**; `1432H11214` is an
image-only PDF. Champion names its sectionals (Woodward, Warren…) and not these
singles, so there is nothing to fill in, and "Westbrook" did not come from
Champion's sheet.

- **Do not invent names**, and never place names ("The Auburn"). Nobody searches
  for them, Champion's sheets and the DealerTide feed say the code, Fahl Homes
  sells the same line under Champion's names, and the September 2026 spam update
  targets scaled place-name content. Local rank comes from the business entity
  (listing, citations, reviews, the town and county pages), not from home names.
- Their **titles lead with the description and end with the code** (Kyle,
  2026-10-16): `planTitle()` in `src/lib/page-title.ts` takes the model number
  and box size, and `isCodeNamed()` (name equals the model number, or is shaped
  like one) switches the ladder to "3 Bed 2 Bath 16×76 Champion Single Wide
  Home, Model 1676H32107" — same drop order as named plans (place, brand, then
  the size, then the type), and the code is never dropped. The detail page also
  stops printing "Model 1676H32107" under an H1 that already says it. Named
  plans are untouched; `tests/page-title.test.ts` pins both ladders. The share
  card (`og:title` / `twitter:title`) carries the same descriptive title since
  2026-10-17 — it used to be "<name> | Factory Direct Homes Center" — with the
  brand restated as `siteName`, because a page-level `openGraph` block replaces
  the layout's and plan pages had no `og:site_name` at all.
- A name that Champion does publish (a new sales sheet with one, the DealerTide
  feed, Champion's own site) can go into the CMS `name` through `/admin`; the
  slug stays, so no URL changes.

# DealerTide refused every website lead for eight days, and nothing said so

Kyle, 2026-10-17: *"Leads are no longer coming through to DealerTide CRM. October
9th is the last time a lead was input."* Measured the same day:

- **Every `POST /leads` to DealerTide since 2026-10-10 02:24 UTC (Oct 9, 10:24 PM
  Eastern) answered `HTTP 401: {"error":"Invalid or revoked API key"}`** — 17
  rejections in Vercel's runtime error log through Kyle's own test at 3:32 PM on
  the 17th. The last accepted lead was 2026-10-09 06:31 UTC. That error text is
  DealerTide's own, so a key was set (`/api/health` → `dealerTide: true`) and
  reaching them; they refused it.
- **Not a code change.** `src/lib/dealertide.ts` and `/api/leads` were last
  touched 2026-09-27; every commit after Oct 7 was SEO, posts, Supabase RLS,
  redirects or Ava. The DealerTide *inventory* sync (2026-10-13) uses a different
  token, on Supabase, read-only — it cannot revoke the partner key and landed
  three days after the failure began.
- **No lead was lost.** `leads-store.ts` did its job: 21 rows (17 distinct
  people) in `public.leads` since the first rejection. They were in Supabase and
  `/admin` → Leads and not in the CRM.
- **Why nobody knew for eight days:** the route's "Lead NOT delivered to
  DealerTide" alert needs `RESEND_API_KEY`, which production does not have, so it
  logged `[leads] DealerTide channel failed…` on every lead and emailed nobody.
  The Supabase row looked identical to a delivered lead. `configured.dealerTide`
  in `/api/health` only ever said a key was *set*.
- **Cause not proven from here.** The sandbox cannot list Vercel env vars or the
  account activity log (403), and cannot reach DealerTide at all. Timeline: Tom
  Schickel (Renter Insight) emailed Kyle at 20:18 UTC on Oct 9 asking for the
  inventory feed to be re-imported, quoting a `?token=` for `api.dealertide.com`;
  Kyle manually redeployed production from the Vercel dashboard at 21:59 UTC
  (`source: "redeploy"`, the step Vercel prompts after an env var edit); the
  first 401 came at 02:24 UTC. The leading theory is that the feed token was
  pasted into `DEALERTIDE_API_KEY`; the alternative is a revocation on
  DealerTide's side. Either way the fix is the same: a valid partner key in
  Vercel, then redeploy, then `/api/health`.

What changed so this is visible next time, and recoverable:

- **`/api/health` now probes the key** (`probeDealertideKey()` in
  `dealertide.ts`, `GET /locations` with the lead key): `dealerTide.key.verdict`
  is `ok` / `rejected` / `unreachable` / `not-configured`, and
  `dealerTide.leadsReachCrm` is the one boolean to look at after a redeploy.
  `configured.dealerTide` still only means "set". The verdict never carries the
  key. Tested against the mock in `tests/leads.test.ts`.
- **`npm run dealertide-replay`** (`scripts/replay-dealertide-leads.ts`, run as
  `vercel env run -- npm run dealertide-replay -- --since=<ISO> [--apply]`)
  rebuilds each `public.leads` row into the payload `/api/leads` would have sent
  (`src/lib/lead-replay.ts`: name split, phone/email back out of
  `contact_info`, the attribution lines from the stored columns, and a first line
  saying it is a replay and when the buyer really enquired) and pushes it. Dry
  run by default; refuses to `--apply` while the key verdict is not `ok`; skips
  rows that look like our own test submissions (`looksLikeTestLead`) unless
  `--include-tests`; a 202 is "already in DealerTide", not a failure, so running
  it twice is safe. `tests/lead-replay.test.ts` pins the payload.
- **The key was replaced and works again.** Measured on production 2026-10-19:
  `/api/health` → `dealerTide.key.verdict: "ok"`, `leadsReachCrm: true`. New
  leads reach the CRM. **The 17 buyers stranded between 2026-10-09 and
  2026-10-17 are still only in Supabase** — replaying them is one command, and
  it cannot be run from an agent session: the sandbox cannot reach DealerTide
  and cannot read Vercel env vars (`GET /v10/projects/…/env` answers 403, and
  there is no `vercel` CLI in the container). Kyle runs
  `vercel env run -- npm run dealertide-replay -- --since=2026-10-10T02:24:00Z`
  to see the list, then the same line with `--apply`.
- **Still the owner's to do:** set `RESEND_API_KEY` on Vercel so the existing
  rejection alert actually sends — still unset on 2026-10-19 (`/api/health` →
  `configured.resend: false`). Until then, a dead key is only visible on
  `/api/health` and in the runtime logs, which Vercel Pro keeps for one day.

# GA4 counts the visit from the first second, and the sitemap refuses the degraded catalogue

Kyle, 2026-10-17: *"Traffic tanked all of a sudden and it should be going up not
down."* Ava's investigation (`TRAFFIC-DROP-HANDOFF.md`) found the site healthy —
200s, indexable, clean sitemap, not blocklisted — and the drop to be a GA4
**measurement** cliff dated to two August changes. Confirmed in Chromium against
the dev server before touching anything:

- Every tag sat behind BOTH the first-interaction gate (`useDeferUntilInteraction`,
  6 s idle fallback, PR #60/#61, 2026-08-18) AND next/script's `lazyOnload`. On an
  idle mobile visit **gtag.js was not even requested until 6.3 s** after
  navigation; a visitor who read for five seconds and left was never a user, a
  session or a page_view. After the interaction it loaded at 1.2 s.
- The consent banner (PR #75, 2026-08-30) was *not* the main loss. `consent.ts` is
  notice-and-**opt-out**: an unanswered visitor is `allowed`. It withholds tags only
  from decliners and Global Privacy Control browsers, and it still must.
- The old inline script called `gtag('config')` twice; measured, that sent **one**
  page_view, so consolidating it does not move the numbers.

What changed (`src/lib/analytics.tsx`, `src/lib/ga-consent.ts`):

- **GA4 is outside the interaction gate** and `afterInteractive`: it loads as soon
  as `useTrackingAllowed()` says yes. Measured after: gtag.js at **273 ms**, one
  page_view, on an idle visit; client navigation sends one more (`gcs=G111`).
  Clarity, GTM and the Meta Pixel still wait for `ready` — a lost session
  recording is not a lost visit. Cost: gtag's main-thread time now lands after
  hydration instead of after 6 s; Lighthouse TBT may read a little higher. That
  is the right trade; do not put GA4 back behind the gate to win a lab score.
- **Consent Mode v2 is declared** (`gaBootstrapScript`: one `config` call, consent
  default queued first, the UA-era `custom_map` dropped). Defaults are `granted`
  because that is what the opt-out model honestly does.
- **Decline mid-visit now stops the tags.** Before, a visitor who clicked Decline
  after GA had loaded kept every tag running until the next navigation.
  `revokeTracking()` sends `consent update` all-denied, sets
  `window['ga-disable-<ID>']` (Google's documented switch — no further hit at
  all, not even cookieless pings) and tells Clarity to stop. Measured: zero hits
  after Decline. The `_ga` cookies already written stay in the jar — gtag does
  not delete them — but nothing reads them again.
- **Untouched, on purpose:** the banner, its wording, GPC handling, the
  pre-paint script, `resolveConsent()`. `tests/analytics-gates.test.ts` holds GA
  outside the gate, the bootstrap shape, the revoke handshake and the consent
  gate's two refusals.

**The sitemap no longer publishes the degraded catalogue** (`src/app/sitemap.ts`,
`src/lib/sitemap-catalogue.ts`). `getSupabaseFloorPlans()` swallows a CMS failure
and pages fall back to the repo copy — right for a page, wrong for the sitemap:
the repo copy is 77 plans, 44 of them `dutch-aspire-*` slugs that 301, and the
~214 live pages would vanish from the file. The sitemap now
reads with `getApiFloorPlans({ requireCms: true })` (the strict path rethrows;
pages keep the lenient default) and `planEntriesForSitemap()` decides: a failed
read, or fewer than `MIN_CMS_SITEMAP_PLANS` (120, between repo-only 77 and live
~214) merged plans, **throws at runtime** (a 500 that a crawler retries, never
a wrong file) and **omits the floor-plan section at build time** so a CMS blip
cannot block a deploy. `tests/sitemap-guard.test.ts` pins all of it, including
that the repo-only count stays below the floor. Blog posts are repo-authored
and were never at risk. (This entry used to say the throw let "ISR keep serving
the last good file"; the route is rendered on demand since 2026-11-06 — see
"The sitemap renders on demand" below for why.)

**Verified, not changed:** the Aug 4 audit's hero CTA to `http://3.216.190.16`
came from the retired AWS CMS `content` table; the hero is static in
`src/app/page.tsx` and points at `/floor-plans`, and production HTML carries no
bare IP (checked 2026-10-17).

**What only Kyle can check:** Search Console → Performance → Clicks for
July–October. GSC counts Google-referred visits independently of any tag or
consent, so steady clicks beside a falling GA4 line is the proof. Also Pages →
indexed count, to rule out a September indexing regression. **Vercel Web
Analytics is not enabled** on the production project (`aggregate_pageviews`
→ 404 "Web Analytics not found", 2026-10-17); enabling it would give a
cookieless, first-party, consent-independent traffic series and settle this
class of question permanently — but it adds a script the privacy policy does
not yet name, so it is Kyle's call, not an agent's.

A stale `.env.local` dated 2026-06-23 with `NEXT_PUBLIC_GA_MEASUREMENT_ID="G-PLACEHOLDER"`
and empty Clarity/GTM/Pixel IDs was found in this working tree and moved to
`/tmp/fdhc-stale-env-local.bak`; it never reached production (`.vercelignore`)
but would have made any local dev server load GA under a placeholder ID.

# Design Your Home draws the exterior from Champion's sales sheets

`/design-your-home` shows the chosen plan as an SVG elevation — front, rear and
both ends — redrawn live in the siding, shingles, shutters or lineals, gable
accent and foundation the buyer picks (`src/components/HomeElevation.tsx`, fed
by `HomeDesigner`). Window and door placement is not invented: it is read off
each model's sales sheet by `scripts/elevations/extract_elevations.py` (see the
README there) into `src/lib/plan-elevations.json`, keyed by model number, so
the HUD/modular and Aspire/Paramount twins share one entry. Any plan with no
sheet gets a *representative* layout from its size, and the caption says so.
The data file is ~80 KB and stays on the server: the designer fetches one plan
at a time from `GET /api/plan-elevation?model=…` (`src/lib/plan-elevation.ts`),
and `tests/plan-elevation.test.ts` fails if a client component ever imports it.

**"Every model pulls up the same home design with overlapping windows" (Kyle,
2026-10-27)** was two defects, both measured before fixing. First, the launch
read only Topeka's L-101 sheets, so **34 of the 41 Prime models** and 11 Aspire
sheets with no text layer all fell back to the one representative layout — a
buyer clicking through Prime saw the same house every time. The extractor now
reads Decatur's LIT-1 colour floor plans (no window codes: a window is the
striped thin box in the wall band, a door a clean break with its leaf swung
out) and OCRs the image-only L-101s, and the seven Prime Reverse Aisle plans
carry their base plan's drawing with `basedOn` set (not mirrored — which axis
"reverse aisle" flips is not recorded anywhere we hold). 231 entries now; only
`HICKMAN`, `MONTE` and `MONTE-RA` (no drawing in the catalogue) stay
representative, and `2856M32173` draws through its H twin. Second, the
representative layout itself placed a living-room window into a bedroom
window's shutters on short singles; `spaceOpenings()` now pushes openings apart
by their trim and drops what runs off the end, and the property test in
`tests/plan-elevation.test.ts` walks every size and bedroom count. Also fixed
there: Champion draws twin living-room windows a few inches apart (a mulled
pair), and the renderer put a shutter on both sides of each, so two panels
landed on top of each other between the panes — `shutterClearance()` now draws
a shutter only where it fits. When a Prime sheet changes, rerun with `--lit`;
`tests/plan-elevation.test.ts` fails if an active Prime model other than those
three loses its sheet-read entry.

The picture is an illustration and is labelled as one, under the specs
disclaimer the page already carries (`HomeElevation` is in the disclaimer
test's marker list). Foundation, steps, skirting and landscaping are site work
the buyer contracts separately (see "We sell and deliver the home" above), and
the caption says that too. No prices anywhere in it. The lead message gains the
exterior choices and which drawing the buyer saw ("drawn from sales sheet
2856H32103" or "representative layout"). Champion's board lists Cypress as a
standard siding colour; the designer used to call it an upgrade and no longer does.

To add or correct a plan's elevation, fix the extractor or the sheet and rerun
— do not hand-edit `plan-elevations.json`.

**What may be picked is per series and section type**, in
`src/lib/exterior-options.ts`, every list transcribed from a Champion document
the site holds (the 2026 Aspire board, the Perfect Options 2026 brochure, the
Aspire Singles/Sectional standards, the 2026 HUD and Modular Exterior Upgrades
sheets, the 2026 Prime Decatur Decor board and Standards sheet). Aspire
(Topeka: Aspire, Dutch, Redman) gets the nine siding colours, two shingles, five
shutters or lineals, the four Perfect Options doors (6-panel is standard), a
patio or atrium door to add, the Black Exterior package, three shake gable
accents, and the dormer and bay/bump-out lists for its section (S-series for
singles, D/X-series for doubles, the modular sheet's for modular). **Prime
(Decatur) is the value series with a fixed feature set** (Kyle, 2026-10-27):
its own five siding colours, five shutters, black 3-tab shingles only, 6-panel
doors, no-grid windows, its own cabinets/counters/flooring, and **no optional
upgrades** — the upgrade checklist, lineals, doors, gable accent, black package
and dormers are all hidden. Switching homes drops any pick the new catalogue
does not offer. `tests/exterior-options.test.ts` holds all of it.

**The dormers, bump-outs, bays and added doors are drawn too** (Kyle,
2026-10-27: "add the exterior elevations look to the rendering"; then the door
images and anything else a buyer judges by eye). `src/lib/exterior-features.ts`
holds one drawing spec per option id — read off the same HUD SGL 1 / DBL 1 and
MD-01..04 sheets the lists came from, rasterised and looked at, not guessed:
the double-wide and modular dormers are shallow gables on the front roof plane
(plain, shake-faced "drop eave", or "setback"); the single-wide S-series
"elevations" (S1 Azek trim and corbel, S2 box-out bay, S10 eyebrow, S5 eyebrow
with lineals) and the double-wide bays (D4, X16) sit on the **gable end around
its window**; the bump-outs are trim-framed zones on the front wall. Placement
rules, all in that file and pinned by `tests/exterior-features.test.ts`: a
dormer and bump-out centre over the front door (else the mid porch, else the
window nearest the middle); an end feature goes on the end without a porch
that has the widest window, and **is not drawn at all when no end qualifies**
(a blank end wall framed in Azek trim is wrong, and 1676H32089 and the 32-wides
showed exactly that before the rule); an added patio or atrium door takes the
widest free stretch of the rear wall, then the front, and two added doors never
share a stretch. A dormer picked from the dormer list wins over the one D2
brings with it, so two gables are never stacked. Each drawn part carries a
`data-feature` attribute, which is how the tests find it in the markup.
Picking a feature turns the preview to the view that shows it; the caption,
the option note and the lead message all say where it was drawn ("shown on
the right end", "on the rear wall", or "not drawn: this plan has no end-wall
window for it"), and that the plant sets the real placement at order — every
sheet says the sizes are nominal. The front-door chips carry a small picture
of each leaf (`DoorSwatch`, the same drawing the elevation uses), because a
buyer choosing between 9-lite and Craftsman wants to see them, not read them.
Interior picks (cabinets, flooring, counters) are still text only.

**Every plan is offered the designer, and every door into it is measured
(Kyle, 2026-10-28: "make sure you offer this feature on all floor-plans … and
a great call to action to capture leads").** The entry points, all built from
`src/lib/designer-link.ts` (`designerHref(slug, { siding, src })`) and the
tracked `DesignerCta` link (GA4 `cta_click`, `cta_name = design_this_home`,
`cta_location` = the placement):

- **Every plan page** renders `DesignThisHome` under the hero: *this* home
  drawn from its sheet in a starting colour, three more standard colours
  beside it (each a link that opens the designer with that siding picked),
  and "Design This Home". The pictures are `<img>`s from
  `GET /api/plan-elevation/image?model=…&series=…&type=…&width=…&length=…&beds=…&siding=…&view=…`
  — a standalone SVG rendered by `src/lib/elevation-svg.ts` from the same
  `HomeElevation` the designer draws with, `defaultChoices()` from
  `src/lib/elevation-defaults.ts` (standard door, first shingle, black
  shutters, a mid-tone standard siding — never an option), cached a day at
  the CDN, `noindex`, ~9 KB (1.6 KB gzipped). Drawn as an image rather than
  inlined so a plan page's HTML and RSC payload do not each grow by four
  SVGs; `elevationSize()` gives the `<img>` its box so nothing shifts.
- **Every catalogue card** (`FloorPlanCard`) carries "Design it in your
  colors →" (`messages/*.json` `card.designIt`).
- **`DesignerPromo`** — the band with one of the page's own homes drawn as the
  example (`pickDesignerExample`: a named, sheet-drawn multi-section first) —
  sits under the homepage's featured homes and, on every listing page
  (`/floor-plans`, the series hubs, the single/double-wide pages and
  `/homes-on-sale`), **inside the grid after the third home** (the `promo`
  prop of `FloorPlansGrid` and `SaleHomesGrid`). See "Listing pages show
  homes on the first screen" below.
- **In the designer:** `?home=` preselects the plan, `?siding=` the colour
  (honoured only when the plan's catalogue carries the label — the page
  checks with `sidingByLabel()`), `?src=` names the placement and rides on
  the `plan_selected` event. Once a home is chosen a bottom bar ("Get my
  line-item quote") and a button under the desktop preview jump to the
  contact section (`cta_quote` step, `from: bar|preview`); the bar hides while
  that section is on screen, stacks above the mobile action bar and consent
  banner via their CSS variables, and stops short of the chat launcher below
  `md`. The designer registers `CurrentHome`, so the layout's mobile Quote
  button quotes the chosen plan, and the success state offers a lot visit
  (`ShowroomVisitButton`, Kyle's priority) before "browse more".

Two things learned building it. **Next refuses `react-dom/server` in a route
handler** (build error E394), and `react-dom/server.browser` renders fine
there but keeps a Node process alive afterwards — `node --test` never exits —
so `elevation-svg.ts` uses `react-dom/server.edge`'s `renderToReadableStream`
(Next's alias keeps that export real in the RSC layer) and reads the stream;
the markup is byte-identical. And **Turbopack's dev cache can serve a stale
`globals.css`**: a class added under `@layer components` was in the file and
in Tailwind's own output but not in the served chunk until `.next/dev` was
deleted. Check the served CSS before concluding a class "does not apply".
`tests/designer-entry-points.test.ts` holds the link shape, the defaults, the
SVG document, the route's headers and fallbacks, and a source scan that every
page above still carries its entry point.

The funnel is measured: every step fires a GA4 `designer_step` event with
`step` (`plan_selected` with `source`, `preview_loaded`, `exterior_pick` with
`field`/`value`, `view`, `cta_quote`, `submitted`, and since 2026-11-25
`full_screen` with `from` (`button`/`picture`) and `design_copy` with the
`email`/`sms` result) next to the existing
`lead_form_start` / `lead_form_submit` events, so the path from plan to quote
can be read in Analytics. The page also
carries server-rendered "how it works" copy and a three-question FAQ (FAQPage
schema) so a crawler sees what the tool is; the elevation API answers with
`X-Robots-Tag: noindex`. Measured before merging (2026-10-27, Lighthouse
mobile, three runs each): production 78/84/78 vs the branch 76/85/77 on
performance, 100 on SEO, accessibility and best practices on both; the page's
compressed JavaScript went 229 → 235 KB and no other route changed.

# SEO sweep 2026-10-29: schema says only what is true, and /llms.txt is generated

A page-by-page pass after the 2026-10-19 audit. Every public page already had
metadata, a canonical, an og:image and alt text on every static image; the
catalogue's 1,742 image rows on active plans passed the alt/kind/URL audit
(the known exceptions in "Catalogue alt text" above are unchanged). What was
wrong was in the markup and in the two files written for answer engines.

- **`/llms.txt` is a route** (`src/app/llms.txt/route.ts` → `src/lib/llms-text.ts`),
  built from `business.ts`, `series-hubs.ts`, `lenders.ts`, `referrals.ts`,
  `factory-direct.ts`, `guides.ts` and the page registry. The static
  `public/llms.txt` (last touched 2026-09-29) still said "State Road 8", "20
  miles from Champion's largest factory", listed Paramount as the live 2026
  lineup, named four "Financing Partners", and promised "No dealership markup";
  `public/.well-known/mcp.json` added "serving 6 states", Wisconsin/Illinois/
  Kentucky, and three dollar price floors. Both are deleted and
  `tests/llms-text.test.ts` fails if either comes back or the generated text
  breaks a rule (dollar figures, lender subsets, the address spelling, states
  outside `BUSINESS.states`). Prose may still say the showroom is "on State Road
  8"; the test checks the address line only.
- **No invented dates in schema.** Thirteen location pages published `Article`
  nodes with `datePublished: "2024-01-01"` (the dealership opened November
  2024) and `dateModified: new Date()` on every render; `/about` dated itself to
  an invented day. They are `structuredData.webPage()` nodes now (`WebPage` /
  `AboutPage`, anchored on `<url>#webpage`, `isPartOf` the site node), which
  carry no date. `tests/structured-data.test.ts` fails on a `datePublished`
  before `BUSINESS.foundingDate` or any `date*: new Date(` under `src/app`.
- **One FAQPage per page.** ~19 pages emitted `structuredData.faqPage(x)` and
  rendered `<FAQSection faqs={x}>` with its own schema on. The test now
  requires `showSchema={false}` wherever the page emits the node itself.
- **Dropped:** the `/financing` `HowTo` (retired rich result; asserted a lender's
  "3–7 business days"). **Corrected:** the `/about` and `/financing`
  `ImageObject` declared `hero-home.jpg` as 1200×630 (it is 1920×1071) and
  captioned it as the showroom (it is a stock exterior).
- **Canonicals.** The root layout no longer sets `canonical: "/"` — a page with
  no `alternates` of its own (the 404 page, `/design-system`) inherited the
  homepage's canonical. `genMeta` now emits the RSS `<link rel="alternate">` on
  every page (a page-level `alternates` replaces the layout's whole object, so
  it had only appeared on the pages that set none). `genMeta` takes `canonical`
  and `noindex`: the 30 `/homes-on-sale/details/*` pages canonicalise to their
  `/floor-plans/*` twin and are `noindex`; `/homes-on-sale/clearance` is
  `noindex` and out of the registry until it lists a home; `/design-system`
  has a `layout.tsx` with `noindex`.
- **Breadcrumbs skip redirects.** `getBreadcrumbs` no longer emits a crumb for
  an intermediate segment with no page (`/series` under `/series/prime`,
  `/homes-on-sale/details`): both are 301s, and the BreadcrumbList named URLs
  that do not exist.
- **Series hubs are linked** from the footer "Home Types" column and from each
  series card on `/champion-homes`; until now only plan-page prose linked
  them, though they are the 301 targets for 186 retired Paramount URLs.
- **Also:** series titles no longer promise "& Pricing" while prices are
  hidden; the series `CollectionPage` is part of the site node, not the
  business; the RSS feed uses `BUSINESS.email` and dates itself to the newest
  post rather than "now"; the first card on `/blog` loads eagerly (it is the
  LCP element); the instant-quote intro in `messages/*.json` lost "No retail
  markup on site work" (removed from every page on 2026-09-28 but the bundles
  sit outside `src/`), and `tests/disclaimers.test.ts` now scans `messages/`.

# Modular twins canonicalise to their HUD page (Kyle, 2026-10-31, option A)

The Oct 31 developer handoff measured the floor-plan duplication: 215 plan URLs
in the sitemap, 96.7–98% text overlap between near-twins, 85.7% between a
HUD/modular pair, and ~104 plan URLs "Discovered – currently not indexed" in
Search Console. Kyle chose option A over consolidating URLs (B) or writing ~200
unique descriptions (C): **a modular (`M`) plan page keeps its URL and its
content but declares its HUD (`H`) twin in the same series as `rel=canonical`,
and `sitemap.xml` lists only self-canonical pages.** No redirects, nothing a
visitor sees, nothing in Supabase. Measured on the live catalogue that day: 215
active plans, **58** modular plans with an active HUD twin, one without
(`aspire-odyssey-3268m32394`, which stays self-canonical). The sitemap drops to
~157 plan URLs, above `MIN_CMS_SITEMAP_PLANS` (120); the floor is checked on the
full set before the canonical filter.

- `src/lib/plan-canonical.ts` is the whole rule: `planModelCode()` reads the
  code from the CMS `modelNumber` first (25 HUD plans — Prime's named ones —
  carry no code in the slug), `hudTwinOf()` matches `2856M…` to `2856H…` **in
  the same series only** (the Aspire ⇄ Prime same-box siblings are different
  products and are not canonicalised), `canonicalPlanSlug()` /
  `canonicalPlans()` are what the page and the sitemap call.
- `/floor-plans/[slug]` `generateMetadata` reads the catalogue (same 5-minute
  cache as the body) and sets `alternates.canonical` and `og:url` to the
  canonical URL. HUD pages and orphan modular pages are unchanged.
- Prices (1.2 in the same handoff): Kyle chose to **keep prices hidden**, so
  `SHOW_PRICES` / `SHOW_SALE_PRICES` stay off and the Product/Offer gate in
  `plan-schema.ts` stays closed.
- `tests/plan-canonical.test.ts` pins the twin rule, the series boundary, the
  orphan case, the sitemap set and the page/sitemap wiring.
- Done when Search Console shows the remaining plan URLs indexed and
  "Discovered – not indexed" under `/floor-plans/` below 10; the 58 modular
  URLs will move to "Alternate page with proper canonical tag", which is the
  intended state, not an error.

# AWS archive: everything the retired stack still held, copied before the account closes

Kyle, 2026-11-02: *"get all data off Amazon so we don't lose anything before
deleting the service."* The site stopped using AWS on 2026-09-11 (see "AWS is
retired"), but the account (913524904651, us-east-1) was still running the EC2
CMS, an RDS MySQL instance and the S3 bucket, and still billing (~$107 for
October). Measured that day: `api.factorydirecthomescenter.com` answered 200
and the bucket's objects were publicly readable one by one, but the bucket
refuses listing (403 on `?list-type=2`) and the backend repo
`kmdudgeon/fdhc-next-backend` is gone from GitHub (404).

**What was archived, and where.** Supabase edge function `aws-archive`
(verify_jwt off; gated by the `x-sync-key` header against the vault secret
`dealertide_sync_key`, driven by `select public.aws_archive('{"step":…}')`)
writes to the **private** storage bucket `aws-archive` and records every object
in `public.aws_archive_files` (key, source URL, bytes, status, error):

- `cms/` — the CMS's public API as JSON: `floor-plan/get-active` (72 active
  plans, 387 KB), one `floor-plan/get-details/<slug>` per plan, `blog/get-all`
  (8 posts) plus each post's detail, `series/get-active`, `brand/get-active`,
  `enquiry/get-enquiry-options`. 85 files. `category/get-active` is a 404 on
  that API, recorded as such.
- `s3/<original key>` — every object any archived JSON, `media_migrations`
  or the DealerTide feed (`dealertide_inventory`) points at in the bucket:
  104 files, 21 MB (71 banners, 1 brochure PDF, the rest sales-sheet pages
  and drawings). Keys keep their path; characters Supabase storage rejects are
  replaced with `_` and the exact source URL is in the table.

**What could NOT be reached without the account, and still needs it:**

- Roughly 17 `floorplans/*.png` objects the DealerTide feed names answer 403
  from S3 (not public, or already deleted). The failures are the `status =
  'error'` rows in `aws_archive_files`. (Rows whose key ends in `}` are a
  regex slip when the feed's JSON was scanned, not real objects; delete them.)
- Any S3 object nothing ever linked to (orphans): the bucket cannot be
  listed anonymously.
- The MySQL database itself: inactive and deleted plans, users, settings and
  **the enquiries (website leads) taken before 2026-09-11**. The public API
  only serves active records; the enquiry endpoints need the CMS admin login.
  `aws-archive` accepts `cms_user` + `cms_pass` (or a `cms_token` from a
  previous run, to stay under the CMS's 5-logins-per-15-minutes limiter) and
  then saves `cms/admin/*.json` for every enquiry endpoint the old site used.
- Files on the EC2 disk (uploads, logs, the deployed app) and the RDS
  snapshot: only an IAM key or the console can take those.

Run order to finish the job once credentials exist: `select
public.aws_archive('{"step":"cms","cms_user":"…","cms_pass":"…"}')`, read
`net._http_response` for the report, then `'{"step":"s3"}'` again so any S3
key the admin JSON reveals is fetched too. Both steps are idempotent and
resumable (`next` names where a batch ran out of its 110 s budget; pass it
back as `after`). Downloading the archive: Supabase dashboard → Storage →
`aws-archive`, or `storage.objects where bucket_id = 'aws-archive'`.

# Adding a plan from a sales sheet Kyle hands over (first done 2026-11-02: Aspire 1636C11CHC1)

Kyle uploaded Champion's L-101 sheet `112AP-1636C11CHC1.pdf` and asked for it on
the site as an Aspire single-wide. The sheet is the only source: **1 bed / 1
bath, 36'-0" x 15'-2" (a 16-wide box), 546 sq ft**, dated 09-28-23, no family
name — so it is code-named, like the other 42 Aspire singles, and
`planTitle()` writes "1 Bed 1 Bath 16×36 Champion Single Wide Home, Model
1636C11CHC1". Its model letter is `C`, not `H`/`M`: `plan-canonical.ts`,
`plan-content.ts` and `plan-elevations.json` all key on `\d{4}[HM]…`, so a
`C` plan has no twin and is self-canonical. Its elevation was read from the
sheet with `scripts/elevations/extract_elevations.py` (mode `l101`, scale
error 0.4%: five 3061 windows, two doors, no porch) and merged into
`plan-elevations.json` as its own entry. Do not invent a name.

The catalogue is Supabase, so adding a plan is data, not code:

1. **The sheet into the bucket** at `<series>/<MODEL>/plans/112AP-<MODEL>-SALES.pdf`,
   plus its page-1 render at `<series>/<MODEL>/previews/112AP-<MODEL>-SALES.jpg`
   (1600 px, JPEG q82 — the same picture `render-sheet-previews.mjs` would
   make on the next build). An agent session has no network path to storage
   except pg_net, and pasting a 400 KB base64 through SQL is not workable, so
   the files ride through the repo: commit them under `public/seed/sheets/`,
   merge, and once Vercel serves them call the edge function `storage-put`
   (gated like the other sync functions) from SQL:
   `select public.storage_put('{"bucket":"floor-plans","key":"aspire/1636C11CHC1/plans/112AP-1636C11CHC1-SALES.pdf","url":"https://factorydirecthomescenter.com/seed/sheets/112AP-1636C11CHC1-SALES.pdf"}')`.
   It fetches only from our own host and never deletes.
2. **Rows:** `floor_plans` (slug `aspire-<model lower>`, name = model, title
   "<MODEL> - 1 Bed 1 Bath Single Wide | Champion Aspire", series, model_number,
   sqft, beds, baths, width/length as plain feet strings, home_type "Single
   Wide", brand "Champion Homes", `brochure_url` = the sheet key,
   `banner_image` = the preview key, is_active true), one
   `floor_plan_documents` row (`kind = 'sales-sheet'`, title "Sales sheet") and
   one `floor_plan_images` row (`kind = 'floorplan'`, the preview). Every
   catalogue read is cached ≤ 10 minutes, so the page, grid, sitemap and Ava
   pick it up on their own (the sitemap only since 2026-11-06 — see the next
   section; before that it needed a deploy).
3. Run `npm run image-audit` on the next build (see "Every catalogue image gets
   checked"), and the elevation extractor on the sheet when convenient.

# The sitemap renders on demand: Vercel never revalidated it (2026-11-06)

The 1636C11CHC1 rows went into Supabase on 2026-11-02 at 18:28 UTC, four
minutes after that day's production build. `/floor-plans` (ISR, 5 min) listed
the home within fifteen minutes. `sitemap.xml` still did not list it on
2026-11-06 — four days, against a route that declared `revalidate = 3600` and
that Vercel's build table showed as `○ /sitemap.xml 5m 1y` (the catalogue
fetch's `next: { revalidate: 300 }` lowers the route's window to five minutes).

Measured before touching anything:

- `x-vercel-cache: HIT`, `age: 107093` (29.7 h) on the sitemap, three fetches
  ten minutes apart, a `?probe=1` query string included — none reached the
  function. `/series/dutch`, the same 5-minute ISR, answered `STALE` at
  `age: 746` and regenerated, as ISR should.
- A redeploy of the same commit (build-time render reads the database) put
  the plan in the file at once: 158 plan URLs. Seven minutes later the sitemap
  was again `HIT` at `age: 419`, past the window, with no regeneration.
- No runtime error on the route, so this is not the guard throwing and ISR
  keeping a stale copy; the CDN simply never revalidates this prerendered
  route handler. Next itself emits it correctly (`.next/prerender-manifest.json`
  carries `initialRevalidateSeconds` for `/sitemap.xml`); the difference is
  on Vercel's side, and only for the metadata route — pages regenerate.
- Vercel's runtime-log tool does not attribute route-handler invocations to a
  `requestPath` (the one certain invocation, the post-deploy MISS, is absent
  too), so "no logs for /sitemap.xml" proves nothing either way. The cache
  headers are the measurement.

`src/app/sitemap.ts` is therefore `dynamic = "force-dynamic"`: every fetch
renders from the catalogue, which `rest()` caches for five minutes and
`recallGood` backs for six hours, so the database sees at most one read per
five minutes however often crawlers ask. The degraded-catalogue guard is
unchanged except in consequence: a throw now answers that request 500 (Google
records "couldn't fetch" and retries) instead of leaving a stale copy in place
— there is no copy to leave. `tests/sitemap-guard.test.ts` pins the setting
and fails if `revalidate` returns to the route. If the sitemap ever needs to
be cached again, verify on production with the headers above — a `STALE`
past the window — before trusting the build table.

# Vercel missed two merges, and a watchdog now says so (2026-11-12)

From 2026-11-07 to 2026-11-12 Vercel created **no deployment at all** for two
merges to `main` (#209 on 11-11, #210 on 11-12) or for their PR branches: no
build, no error, no status on the commit, on **both** Vercel projects, which sit
on different teams. Production stayed on #208 for five days and nothing said so.
A manual production deployment of `main` (Vercel MCP `create_deployment` with a
`gitSource`) brought it current on 11-12; its first attempt failed in the build
fetching Google Fonts ("Can't resolve '@vercel/turbopack-next/internal/font/
google/font'") and a plain retry passed. Minutes later the integration built
#211's preview by itself. **Cause not identified**: both projects missing the
same pushes points at the GitHub App or Vercel's side rather than a project
setting, and two public reports describe the same symptom in the same weeks,
unresolved. Do not write a cause down as fact.

- `.github/workflows/deploy-watchdog.yml` runs on every push to `main`, waits
  for the `Vercel – factorydirecthomescenter` status on that commit, and goes
  red when it never appears or ends in failure. With the repo secret
  `VERCEL_DEPLOY_HOOK_URL` set (Vercel → Settings → Git → Deploy Hooks, branch
  `main`) it also POSTs the hook once, which rebuilds `main` without the
  GitHub integration. The hook URL is a credential; never commit it.
- **After merging, check the live site, not the merge.** `robots.txt`, a
  changed title, `/api/health`: a merged PR proved nothing for five days.
- The second project (`factorydirecthomescenter-com`) is not watched: it
  serves no domain.

# Design Your Home: full screen and the buyer's copy

Added 2026-11-25 at Kyle's request: the designer opens full screen on click,
and a buyer can have their design emailed and/or texted to them, but only once
the whole lead form is answered (name, email, phone, cash or finance, land or
community, time frame — all now required in the designer).

- **Full screen** is a frame, not a route: `HomeDesigner`'s `shell()` lays the
  same form over the page (`fixed inset-0 z-[55]`: above the header, mobile bar
  and chat at z-50, below the consent banner at z-60 and the lot-visit dialog at
  z-100). "Open full screen" above step 1 or a click on the picture opens it;
  Close, Escape and Back close it (a history entry is pushed). Nothing remounts.
- **The copy** is sent by `/api/leads` itself, after the spam and Turnstile
  checks, when `source` is "Home Designer" and `sendCopy` asks for it
  (`src/lib/design-summary-send.ts`). It goes only to that submission's own
  email and phone, only when `missingForCopy()` is empty, and a text also needs
  `smsConsent` (the never-pre-ticked box worded by `SMS_CONSENT_TEXT`). The
  response carries `designCopy: { email, sms }` (`sent`, `not-requested`,
  `not-configured`, `incomplete`, `failed`); the lead itself is never affected.
- **What is in it** is rebuilt from the catalogue, never taken from the
  request: the home by slug (`src/lib/designer-plans.ts`), every pick checked
  against that home's board (`sanitizePicks` in `src/lib/design-summary.ts`),
  the same `designLines()` the sales team's lead message uses, the dealership's
  name, address, phone, email, site and hours from `BUSINESS`. The buyer's first
  name is the only request text in it (escaped); their notes are left out.
- **Pictures** are rasters because email clients do not show SVG:
  `/api/design-summary/image?d=<encodeDesign>` (PNG of the elevation, same
  `HomeElevation` drawing) and `/api/design-summary/floor-plan?home=<slug>` (the
  plan's drawing as JPEG; most are WebP). Both use `@napi-rs/canvas`
  (`serverExternalPackages`). Site-relative drawings are fetched from the live
  site, because a preview deployment's own URL is behind Vercel's login.
- **Offered only when it can be sent:** the page passes `copyChannels` from
  `designCopyConfigured()`; preview deployments always show both so the form can
  be reviewed. Production shows nothing until `RESEND_API_KEY` (email; the
  sender `DESIGN_COPY_FROM` defaults to sales@ and must be on a Resend-verified
  domain) and the Twilio variables (text; needs A2P 10DLC registration) are set.
- SEO: the page publishes a `WebApplication` node (provider `businessRef()`),
  a full-screen FAQ, and a "copy of my design" FAQ only where a channel is
  offered, so neither the copy nor its FAQPage schema promises a send the
  deployment cannot make. Its registry entry carries `updated`, which the
  sitemap now publishes as lastmod for any registry page that sets it.
- Tests: `tests/design-summary.test.ts` and the "Home Designer copy" cases in
  `tests/leads.test.ts`.

# Conversion events: every phone link, Ava's leads, and an exit pop-up that used to discard its leads (2026-11-25)

GA4 (property 477174469) was collecting `generate_lead` and `phone_call_click`
but neither was marked a key event, and three lead paths were unmeasured — one
of them was not a lead path at all:

- **`ExitIntentPopup` never sent anything.** Its submit handler waited one
  second ("Simulate API call"), showed "You're In! A home specialist will
  contact you within 24 hours" and discarded the address: no request, no row in
  `leads`, nothing in DealerTide. It now posts to `/api/leads` (source
  "Exit Pop-up") with `useAntiSpam()`, asks for a name because the route
  rejects a lead without one, and shows success and fires
  `trackLeadFormSubmit("exit_intent")` only after the route accepts it.
- **A lead or visit Ava saved in chat fired no event.** `AvaChatWidget` now
  calls `trackLeadFormSubmit("ava_chat" | "ava_visit")` once per session each
  (a ref, not state, guards it), plus `chat_open` (once per page load) and
  `chat_message`.
- **Only hand-labelled `tel:` links counted.** `usePhoneClickTracking()` (in
  `useTracking`, so site-wide) listens on `document` in the **bubble** phase.
  React delegates onClick to the root, so a component's own
  `trackPhoneClick("header_nav")` runs first and marks the gate in
  `src/lib/phone-click.ts`; the listener then stands down. One tap, one event,
  and the specific label wins. A capture-phase listener would invert that. A
  phone click also sends Meta's standard `Contact` next to the custom
  `PhoneCall`. Label a link with `data-track-location` if the landmark default
  (header / footer / dialog / aside / page_body) is not enough.
- **Page views:** the landing view comes from the bootstrap
  (`send_page_view:true`); `usePageTracking` skips its first run and reports
  navigations only. It used to fire on mount as well and was a no-op only
  because gtag.js had not loaded yet. **Do not set `send_page_view:false`** (an
  outside suggestion that day): the hook cannot send the landing view, so every
  landing page view would disappear. **Do not commit `debug_mode: true`** either;
  test with Tag Assistant, which turns DebugView on for one session.

Measured in Chromium on the dev server with Google and Meta stubbed, reading
`window.dataLayer`: one `config` on load, one more per client navigation; one
`phone_call_click` per tap for a labelled and an unlabelled link; Ava's lead
and visit once each across two replies that both carried the flags; the pop-up
posted first/last name, email and source and only then showed success.
`tests/conversion-tracking.test.ts` holds all of it.

**Kyle's to do in GA4** (no agent tool can): Admin → Data display → Key events →
New key event, for `generate_lead` and `phone_call_click`.

# Search Console 2026-11-29: the lists are Google's memory, and unknown plan URLs get one more chance

Kyle sent the Page indexing export (250 indexed, 651 not) asking for the live
site to be fixed. Every count was measured against production before anything
changed:

- **Crawl of the live site** (234 sitemap URLs plus every internal link, 322
  pages): all 200, no internal link to a redirect or a 404, every sitemap URL
  self-canonical and indexable, 58 modular twins canonical to their HUD page,
  30 sale-detail pages `noindex`. All 556 literal redirects in `next.config.ts`
  answer 308 to a 200 in one hop.
- **"Page with redirect" (377)** is the retired URLs doing their job (Paramount,
  `dutch-aspire-*`, town posts, `?lang=`). All 141 examples end at a 200. It is
  a status, not a fault, and "Validation failed" on it means only that the URLs
  still redirect. 51 take two hops (`?lang=` on an old slug: the config
  redirect runs before `proxy.ts`), which Google follows.
- **"Not found (404)" (55):** 49 already redirected (last crawled before the
  fixes), 5 are `/_next/static/…?dpl=` assets of old deployments (they cannot
  and should not exist), and **one was live**: `/brands/…/Sectionals/pierre` →
  `/floor-plans/pierre` → 404, because the pattern redirect hands on whatever
  slug it is given.
- **"Alternate page with proper canonical tag" (51)** and **"Excluded by
  noindex" (1)** are the intended state of the modular twins and
  `/homes-on-sale/clearance`.
- **"Crawled / Discovered – currently not indexed" (98 + 52)** is Google
  declining near-duplicate plan pages; no redirect or tag changes it. The lever
  is distinct copy per plan (option C in the 2026-10-31 handoff) and prices.
- **"Server error (5xx)" (1):** no URL was supplied. Production logged 41
  `fetch failed` (Supabase socket) errors in seven days across catalogue
  routes, the known intermittent failure the retry in `resilient-fetch.ts`
  covers; one of those reaching Googlebot is the likely source. Not proven.

**The fix:** `src/lib/legacy-plan-url.ts` (`resolveLegacyPlanSlug`). Before
`/floor-plans/[slug]` or `/homes-on-sale/details/[slug]` answers 404 it asks
whether the URL is an old name for a current home: wrong capitals, Champion's
model code under any series word or family name (the H/M twin when that
construction is not sold), or the home's own name, where a family sold in
several lengths lands on its shortest HUD-code home (the `FAMILY_PAGES` rule).
A match is a `permanentRedirect` (308, checked on `next start` for a bot and a
browser user agent); anything else is still a 404. **Do not widen it into a
catch-all**: sending every unknown URL to the catalogue is a soft 404. The
literal redirect lists stay the first line (one hop, no render);
this is the backstop for shapes nobody wrote down. `tests/legacy-plan-url.test.ts`.

**For the next export:** the summary CSV has counts only. Ask for each row's
own export (click the reason → Export), which lists the URLs; that is what
turned "55 404s" into one real defect in a minute.

# The header has one Sale tab with Available Now under it, and ten tabs is what its bar holds (2026-11-29)

Kyle asked for the sale and clearance pages in the header, then chose the
shape: **one "Sale" tab, with "Available Now" nested under it.** `navLinks` in
`Header.tsx` gives the Sale entry `children` (`saleAll` → `/homes-on-sale`,
`availableNow` → `/homes-on-sale/clearance`); labels are `header.nav.*` in
`messages/*.json`. Sale is the second tab, bold in `--color-orange-text`.

- **Desktop:** the panel opens on hover and on `focus-within`, so a keyboard
  user tabs from "Sale" into its two links, and the tab itself is a plain link
  to `/homes-on-sale` for anyone who never opens it. No JavaScript state.
- **Phone menu:** "Available Now" is indented under "Sale".
- **Ten tabs is the limit.** The bar is capped at 1216px (`max-w-7xl`), so more
  screen does not make more room. Measured in Chromium: ten tabs leave 92px in
  English and 15px in Spanish at 1280; an eleventh pushes the phone button off
  the edge in Spanish. **Resources is `menuOnly`** (phone menu and footer, not
  the desktop bar). A new desktop link replaces a tab or goes under one;
  `tests/indexing.test.ts` fails at eleven and if clearance becomes its own tab.

# The designer page is a WebPage, not a Software App (Search Console, 2026-12-01)

Search Console's "Software App" report flagged `/design-your-home` with two
errors: "A value for the aggregateRating or review field is required" and "A
value for the offers field is required". The page had published a
`WebApplication` node (a `SoftwareApplication` subtype) describing the designer
as a free tool. Google treats any such node as a candidate Software App rich
result, and that result requires both an `offers` entry and a rating or review.
Neither can be supplied honestly here: reviews are real or absent
(`src/lib/reviews.ts`), the tool has no price, and a `$0` offer invented to
satisfy a validator is still an invented figure. So the app typing could only
ever report errors and never earn the rich result.

`src/app/design-your-home/page.tsx` now publishes `structuredData.webPage()`
like every other landing page (the FAQPage from `FAQSection` is unchanged).
`tests/structured-data.test.ts` fails on any `SoftwareApplication`,
`WebApplication`, `MobileApplication` or `VideoGame` type under `src/`. The
report clears on Google's next crawl; there is nothing to validate by hand.


# Google reviews on the homepage, and why they are not schema (Kyle, 2026-12-01)

Kyle: *"We have Google reviews on our Google my business listing. Please use
those."* The listing (place id `ChIJydZ_aYcRFogR5S-0uEBbno8`) carried **5
reviews, 4.6 stars**, read through the OpenSEO connector's business-reviews
tool that day: four 5-star (one rating-only, no text) and one 3-star ("Only had
1 model on display. Easy to find."). All five are in `src/lib/reviews.ts`
verbatim — names as published, ISO dates from the review timestamps, no
location (none stated one), each linked to the listing's reviews page.

- **The homepage quotes three, states the aggregate over all five.**
  `featuredReviews()` picks the reviews with text, highest rating first then
  newest, capped at three — a deterministic rule, not a hand-picked list — and
  the section's subtitle says "Rated 4.6 out of 5 across 5 Google reviews"
  from `reviewStats()`, with "Read every review on Google" under the cards.
  So the 3-star review is not quoted but it is counted and one click away.
  Quotes are kept exactly as written, emoji included.
- **No `Review` or `AggregateRating` markup, and not because the reviews
  are fake.** Google's review-snippet guidelines call a review of a business
  published on that business's own site "self-serving" and make
  LocalBusiness/Organization ineligible for the star feature on that basis,
  whatever the review's source; they also want ratings collected from users
  directly, not copied from another site. Markup here would earn nothing and
  read as gaming. `tests/reviews.test.ts` fails if any file under `src/` calls
  the review or aggregate-rating generators or types such a node; the
  generators themselves stay in `seo.ts`, uncalled. (The 2026-10-29 sweep's
  rule that a Product needs offers/review/rating is about plan pages and is
  unchanged.)
- **Adding a review:** copy it from the listing exactly, keep every review the
  listing shows (a dropped low review makes the stated aggregate a lie), and
  rerun `npm test`. The test also refuses the three placeholder names.

# "Retail", not "MSRP", and no last-chance wording (Kyle, 2026-12-02)

Kyle: Champion does not set or mandate a suggested retail price, so the site
must not call our reference figure "MSRP" or "Manufacturer's Suggested Retail
Price". It is **our own retail (list) price**, set by the dealership, and
`RETAIL_PRICE_DEFINITION` in `src/lib/sale.ts` is the one wording (sale terms,
`/terms`, the pricing disclaimer and Ava all say the same thing). The `msrp`
field name in the price data is unchanged; only what a visitor reads changed.

Same day, because the same 25% may run again in January:

- **No limited-time, last-chance, countdown or "ends today" wording.**
  `saleDeadlineLabel()` now reads "Through December 31, 2026" and never counts
  down; "LIMITED TIME OFFER", "Don't Miss Out", "only N days left" and the
  clearance page's "Last chance pricing" are gone. Ava is told the same.
- **Every offer carries `SALE_SUBJECT_TO`** ("subject to change and subject to
  availability") and covers "every Champion Home Builders floor plan we carry".
- The strike-through on the retail figure was removed (was/now styling says
  homes normally sell at the higher number).
- December's phase ("Home for the Holidays Sales Event", 25%, Dec 1 to 31) has
  **no production-month condition**: Kyle said a signed order and deposit lock
  the savings in. `productionMonth` is optional on a phase for that reason.

`tests/sale.test.ts` holds all of it, including a source scan of the public
sale files for "MSRP" (case-sensitive), "limited time", "last chance", "don't
miss out", "days left" and "ends today/tomorrow". Not touched: `src/lib/blog.ts`
(not served; its two MSRP posts would need rewriting before they are ever
published), the admin campaigns page, and `docs/`. Whether the wording is
sufficient under 16 CFR 233 and Indiana's Deceptive Consumer Sales Act is for
Kyle's attorney, not for this file.

# A sale phase can carry a seasonal theme, and the announcement bar was hidden (2026-12-02)

Kyle asked for the December campaign to be Christmas themed on the site and
more prominent. `SalePhase.theme` (`"christmas"` on the December row) drives
three things, all of which stop when the phase ends:

- `HolidaySaleBand` (`src/components/HolidaySale.tsx`) above the homepage hero,
  replacing the small sale badge: the offer, its scope and dates, a
  three-step "How the sale works" row (floor plans, the designer, the
  showroom), a quote button, a link to `/homes-on-sale`, a call button and the
  subject-to line. Kyle (2026-12-02): buyers should not have to search the
  site for the sale, so the details sit on the main page itself.
- `HolidayGarland` (a cartoon evergreen garland with bows, an inline-SVG
  background) on the band and above the sale page hero, and `CartoonTree`
  (a smiling tree with gifts, inline SVG) beside both; the sale hero's
  overlay turns red and green. Kyle asked for trees and garland, "fun and
  almost cartoon like". Both drawings are our own, decorative and
  `aria-hidden`.
- A taller red `AnnouncementBar` that names the event.

No animation and no image request. `tests/sale.test.ts` pins the theme to the
phase and scans the new file for the banned wording.

**Found on the way: the announcement bar rendered underneath the fixed
header.** Measured in Chromium at 1280px: the bar sat at y 0 to 52 behind a
65px header, so desktop visitors never saw it and phones saw a sliver. It now
has a top margin equal to the header's height. That moves page content down by
the header's height while a sale runs, which is what the bar was always meant
to do. Checked by screenshot on `/` and `/homes-on-sale` at 1280px and on `/`
at 390px.

# The sale page says what the offer is in markup too (2026-12-02)

Kyle asked for the sale work to be checked for SEO, speed and answer engines
before merging. What was added, all driven by `src/lib/sale.ts` so it stops
with the phase:

- `saleSchemaGraph()` (`src/lib/sale-schema.ts`): one `@graph` on
  `/homes-on-sale`, a `WebPage` whose `mainEntity` is an `Offer` with
  `validFrom` / `validThrough` and `offeredBy: businessRef()`. **Not** an
  Event/SaleEvent (Google's event guidelines exclude sales), not a Product, and
  no price while prices are hidden.
- `saleFaqs()`: four questions answered from the terms, rendered by
  `FAQSection` (which emits the FAQPage node) above the sales-alert form.
- `/llms.txt` gains a "Current sales event" section while a phase runs, and the
  route revalidates hourly.
- A themed phase passes its own share image to `genMeta`
  (`public/images/sale/christmas-sale-share.jpg`, 1200x630), so a link posted
  on Facebook shows the offer.
- Two Lighthouse accessibility findings that predate the sale work: the review
  stars' `aria-label` sat on a plain `div` (now `role="img"`), and the designer
  promo link's `aria-label` did not contain its visible caption (WCAG 2.5.3).

Measured on `next start` (Lighthouse 13 mobile, three runs): homepage
accessibility 97 to 100, best practices and SEO 100 on `/` and
`/homes-on-sale`, CLS 0; homepage performance 84 to 91 against 87 to 89 for
`main` built the same way, i.e. no change beyond run-to-run noise. Two traps:
`pkill -f "next start"` does not stop the server (the process is
`next-server`), and a rebuild without `rm -rf .next` served the old prerender,
so the first "after" run measured the old page.

# The Christmas event is white and green, twelve homes carry prices, and the long terms fold away (Kyle, 2026-12-03)

Three requests after the first Christmas version went live:

- **Colour.** "Red means stop and green means go." The homepage band, the
  garland strip, the announcement bar, the sale hero overlay and the share
  image are white and evergreen now; red survives only on the garland bows and
  the ornaments. Do not bring the red background back.
- **Twelve homes with prices and photos on the main page.** `SaleSpotlight`
  (`src/components/SaleSpotlight.tsx`, data in `src/lib/sale-spotlight.ts`)
  sits under the homepage hero while a sale runs: three Aspire singles, three
  Aspire doubles, three Prime singles, three Prime doubles, each with a photo,
  the sale price, "25% off our retail price of $X", a quote button and a link
  to its plan page. Retail comes from the price sheet and the sale price is
  computed from the running phase; nothing is typed. **This is the one place
  the site publishes home prices.** `SHOW_PRICES` and `SHOW_SALE_PRICES` are
  still off, Ava still quotes no dollar figure, and no price goes into
  structured data. Whether to widen that is Kyle's call.
- **Photos.** Each card leads with `pickSpotlightPhoto(gallery)` from the live
  catalogue: an exterior, else a named room, else the first image, never a
  drawing. Match on the **file name**: every catalogue URL contains the bucket
  name `floor-plans`, so a pattern over the whole URL calls every photo a
  drawing (the first version did, and picked nothing). Champion has no
  photograph of 1452H21081, the 40' Monroe or the Fillmore, so those three
  show their floor plan until Kyle supplies photos.
- **Terms.** The qualifier that changes what a price means (base home only,
  what is extra, the dates, subject to change) stays in plain sight beside the
  offer, as the FTC's .com Disclosures guidance asks. The long terms moved to
  the bottom of `/homes-on-sale` and of the spotlight section inside a
  `<details>`: collapsed, but in the page for readers and crawlers. Do not
  collapse the short qualifier too.


# Spotlight prices are off again (Kyle, 2026-12-03, evening)

Hours after the twelve spotlight prices went live Kyle asked for all home
pricing to come down: "They seem incorrect." `SHOW_SPOTLIGHT_PRICES` in
`src/lib/price-visibility.ts` is `false`; the cards keep their photos, "25% off
retail" and the quote button, and show no dollar figure. The site again
publishes no home price anywhere. Do not turn it back on until Kyle has checked
every figure against his current price sheet and says so. The twelve price ads
and the Spotlight artwork board carry the same figures and should not be used
until then. `tests/sale.test.ts` holds the gate.


# The sale is on every floor plan and says so everywhere; the clearance home has a price (Kyle, 2026-12-05)

- **No "12 Homes at 25% Off".** The count read as though only twelve homes
  were on sale. `SaleSpotlight` is headed "Every Floor Plan Is 25% Off Retail";
  the twelve cards are examples and `tests/sale.test.ts` fails on "12 homes" /
  "twelve homes" in that component.
- **The cards start above the fold.** `HolidaySaleBand` is split into
  `HolidaySaleHeadline` (the offer, dates and the short qualifier, kept short)
  and `HolidaySaleSteps` (how the sale works, the buttons). A themed homepage
  now runs headline → `SaleSpotlight underHeadline` → steps → hero. The hero
  image is not preloaded in that layout (`belowSale`) and the first three card
  photos load eagerly (`CatalogueImage eager`), because they are the LCP
  candidates now. An unthemed sale keeps hero → spotlight.
- **Every plan page states the offer**: `PlanSaleNotice` above the price line
  on `/floor-plans/[slug]`, only while a phase runs and covers every plan
  (`allHomes`), with the short qualifier and a link to the terms.
- **The clearance Churchill**: "Available December 16 for immediate delivery*"
  with the footnote "*See housing consultant for complete details or call us
  now!", "Home available for delivery THIS MONTH!" (shown only while
  `availableDate` is in the current month), and a **clearance price of
  $80,926 "including the upgrades and document fee"**. All of it lives in
  `src/lib/overstock-homes.ts` (`availableDate`, `price`, `priceIncludes`,
  `OVERSTOCK_FOOTNOTE`); the clearance page and `ClearanceFeature` (on
  `/homes-on-sale`, above the sale list) print it from there. **This is the
  one home price on the site**, given by Kyle for this unit; `SHOW_PRICES`,
  `SHOW_SALE_PRICES` and `SHOW_SPOTLIGHT_PRICES` are still off, no price goes
  into structured data, and Ava quotes no other. Kyle confirmed the same day that
  $80,926 is **after** the 25% discount (`priceAfterDiscountPercent: 25`), so
  `overstockPriceNote()` prints "Price after the 25% discount, including the
  upgrades and document fee." under it and no "25% off" badge sits on the home:
  the sale does not come off this figure again. `OVERSTOCK_PRICE_EXTRAS` reads
  "Plus delivery, set-up and tax." (Kyle: "It's always plus delivery, setup
  and tax."). **Ava may state this one price** (Kyle: "Give it to her"):
  `clearanceSection()` in `ava-knowledge.ts` hands her the figure with what it
  includes and what is extra, and `ALLOWED_DOLLAR_FIGURES` in
  `ava-guardrails.ts` admits exactly the prices in `overstock-homes.ts`, so
  any other home figure, a rounded one included, still swaps the reply for the
  quote redirect. She is told never to take the sale off it again or derive
  another number from it. `tests/overstock-homes.test.ts` holds both.
  Remove the entry the day the home sells.

# Listing pages show homes on the first screen

Kyle, 2026-12-05: too much sat between the top of a listing page and the homes
the visitor clicked through to see, on phone and desktop. Measured on
production `/floor-plans` at 1343×894: the first card started **1,611px** down
(hero 465, "What a home costs" 258, the Design Your Home band 434, search and
filters ~340). What changed, on `/floor-plans`, `/single-wide-homes`,
`/double-wide-homes`, every `/series/*` hub and `/homes-on-sale`:

- **Short heroes** (`py-8 lg:py-10`, a one-sentence intro). Do not grow them
  back; copy that explains pricing, the series or the sale goes under the grid.
- **"What a home costs"** on `/floor-plans` sits under the grid, above the FAQ.
- **Series hubs list their plans straight after the hero**; "What you get" and
  "Best for" follow the plans.
- **The Design Your Home band renders after the third home** (one desktop row,
  three phone cards), or after the last card when a filter leaves fewer.
- **On a phone the spec filters are one swipeable row**, not four wrapped rows.
- `/homes-on-sale`: the shortlist explanation moved under the sale homes and
  the hero lost its fixed minimum height. The offer itself still leads.

Measured on the dev server after the change (first card's top, desktop 1343×894
/ phone 390×844; the header and sale bar take 117px of each): `/floor-plans`
579 / 621, single wide 607 / 742, double wide 633 / 768, Aspire 557 / 636,
Prime 589 / 630, `/homes-on-sale` 870 / 1,059. The sale page is the one where a
phone still scrolls once: the offer fills the first screen there on purpose.

**Extended to every other page the same day** ("do all of the pages that have
the same issue"). 35 more heroes (about, blog index, Champion Homes, contact,
Design Your Home, FAQ, financing, the guides, every location template and
hand-built location page, options, resources, showroom, clearance, search,
privacy, terms) carried `pt-32 pb-20 lg:pt-40 lg:pb-28` or `py-20 lg:py-28`:
top padding sized for a header that no longer overlaps the page, so each hero
ran 450 to 710px on desktop. All are `py-10 lg:py-12` now, with the H1 at
`text-4xl lg:text-5xl` (or `text-3xl lg:text-5xl`) and `mb-4`. Measured on the
dev server at 1343x894: heroes are 190 to 470px and the first section under the
hero starts on the first screen on every page checked. Not changed: the
homepage, plan detail pages and blog posts, which have no padded hero band.
A new page's hero uses `py-10 lg:py-12`; do not copy `pt-32` from an old diff.

**Third pass, same day: the space between sections** ("yes they do have tons
of wasted space, please look again"). Trimming heroes was not the whole of it:
56 sections carried `py-24 lg:py-32`, so two adjacent sections put 256px of
blank page between them on desktop, and heading blocks sat on `mb-16`/`mb-20`.
One scripted pass over `src/` (admin and `/design-system` excluded) mapped the
big values down: section padding to `py-12 lg:py-16` (`py-16`/`py-14` to
`py-10`, `lg:py-20`/`lg:py-24` to `lg:py-14`), `mb|mt-14..20` to `10`/`12`,
`gap-16` and `space-y-12..16` to `10`. Blog posts got the short hero too (the
second pass had skipped `BlogPostTemplate`). **Plan pages:** `PlanNarrative`
ran as one `max-w-3xl` column that left 40% of every desktop screen empty; it
is two CSS columns from `lg` up, each section `break-inside-avoid`. Measured
on the dev server at 1343px, whole-page length before / after: `/` 15,889 /
14,618, `/about` 9,052 / 8,026, `/locations/auburn` 5,085 / 4,717, a Prime
plan page 6,100 / 5,111, `/financing` 9,146 / 8,314, `/guides/pricing` 7,612 /
6,612. New sections use `py-12 lg:py-16`; `py-24 lg:py-32` should not return.
The one large value left on purpose is `pb-24` on the catalogue grid, which
clears the sticky compare bar.

**The fixed header's space is held by a spacer in `Header.tsx`** (same day,
caught by Vercel's review on PR #237). The only offset had been a margin on
the sale bar, and each hero's `pt-32` cleared the header when no bar showed.
With the heroes shortened, a dismissed or ended sale put every page's heading
behind the 65px header. The spacer sits before `AnnouncementBar` and the bar's
own `marginTop` is gone. Measured at 1343px and 390px on five page types:
`<main>` starts at 65px with the bar dismissed and under the bar otherwise.
`tests/header-offset.test.ts` holds it.


# Marketing consent on every lead form (2026-12-07)

Kyle, 2026-12-07: *"add the marketing consent to our website for every form and
need it to come over to the dealertide correctly to keep on file."*

- **Two permissions, kept apart.** `LeadConsent` (under each submit button) now
  covers only answering *this* request. Marketing (sale alerts, new floor plans,
  offers, nurture texts) needs `MarketingConsentBox`: separate, never pre-ticked,
  never required. Do not let the submit notice grow back into marketing wording.
- **Wording is versioned** in `src/lib/marketing-consent.ts` (en + es; `my` shows
  English). Forms send only `marketingConsent: { given, version, lang }`; the
  server looks the text up by version, so a POST cannot file wording of its own.
  Change the wording only by adding a new version.
- **Statuses:** `yes` (box ticked), `no` (box shown, left unticked), `not-asked`
  (no box: Ava's chat tools, old cached pages, unknown version). Only `yes`
  permits marketing.
- **DealerTide:** the partner `POST /leads` schema is unconfirmed, so no new
  top-level fields. The verdict goes in the lead note right under `Form:` —
  `MARKETING CONSENT: YES|NO|NOT ASKED` — then time, form, page and wording
  version, and for YES the full wording. A 202 "duplicate" means DealerTide kept
  the older contact and the new note (consent included) did not land; Supabase
  still has it.
- **Supabase:** `public.lead_consents` (migration `20261207_lead_consents.sql`),
  one row per lead with status, wording, time, form, page, IP and browser. A
  separate insert from the lead on purpose, so a missing table can't take leads
  down. `/api/leads` writes it, except for `skipStore` leads, where `submitLead`
  writes it with the visitor's own IP.
- **Forms covered:** ContactForm, QuoteModal (quote + lot visit), SaleClaimForm,
  SalesAlertForm, EmailBrochureForm, ExitIntentPopup, HomeDesigner,
  PriceQuoteModal (also Ava's "Get my quote" and the mobile bar), LeadCaptureForm
  (unused). `tests/marketing-consent.test.ts` fails if a component posts to
  `/api/leads` without the box.
- **Legal review pass (2026-12-07, Kyle: "make sure the legal verbiage covers
  me for everything").** The v2026-12-07 wording names Factory Direct Homes
  Center LLC and those acting for it; covers autodialed and prerecorded or
  artificial incl. AI-generated voice (FCC Feb 2024 ruling); says "even if my
  number is on a Do Not Call list" (Indiana's do-not-call law exempts calls made
  at the consumer's express request, IC 24-4.7-1-1); has the subscriber /
  regular-user confirmation (reassigned numbers); lists the FCC reply words and
  "any other reasonable means" for withdrawal; and links the privacy policy and
  `/privacy#text-messages` (Text Message Terms: frequency, rates, HELP/STOP,
  carriers not liable, mobile opt-in data never shared for third-party
  marketing, 10-business-day opt-out, five-year consent records). Those
  promises are operational: DealerTide/Twilio must honor them. Not legal advice.


# Floor-plan photos follow the home, and a drawing is never mistaken for a photo (Kyle, 2026-12-03)

Kyle: *"find all of the photos back to all of the floor plans you can find
photos for. Make sure you add all the seo aio and proper photo data for seo."*
On 2026-12-03, 85 of the 216 cards on `/floor-plans` opened on a floor-plan
drawing. Two causes, one in the data and one in the code.

**Data: the photo shoots stayed behind on the retired Paramount rows.**
Retiring Paramount (2026-09-26, above) 301'd every Paramount URL to the Aspire
page for the same model, but Champion's Box photo sets and the DealerTide photos
were attached to the Paramount rows, which are now unpublished. Westbrook
(1676H32107) had 98 photos on a page nobody can reach and 14 on the one buyers
land on. `supabase/migrations/20261203_restore_floor_plan_photos.sql` copies
them (678 rows, nothing uploaded: every path is already in the bucket) and sets
30 card images from a drawing to the home's own exterior photo. It is generated,
not hand-written; the rules it follows are the rules for any future copy:

- **Match by the model in the photo's filename**, falling back to its storage
  folder only when the filename has no model. DealerTide filed
  `112-aspire-2860h32047-kitchen-staged.jpg` under the 2864 Woodward's folder,
  and a Paramount 2860 row carried the 2856 shoot; neither moves to another
  length. The HUD/modular twin (2856H32392 ↔ 2856M32392) is the same home and
  shares.
- **Skip near-duplicates** by normalised filename (the same shot is often in
  the bucket twice, once under Box's name and once under DealerTide's).
- **Order the new rows** exterior, aerial/rear, kitchen, living, dining,
  primary bedroom, primary bath, bedrooms, baths, utility, the rest; appended
  after the plan's existing rows so the drawing pick (`drawingFrom`) is
  unchanged.
- **A banner changes only** when the current one is a drawing, a sheet or a
  legacy image named by model number alone, and every `update` is guarded by
  the old value, so an `/admin` edit made since wins. `_LR` renderings are not
  used as banners (`describeImageFile` deliberately leaves `_LR` unnamed).
- **Run `npm run image-audit` after applying it**, as for any catalogue imagery.

**Code: the drawing detector matched the bucket's name.** `pickDrawing()`
tested the whole URL against `/floor-?plan/`, and the storage bucket is called
`floor-plans`, so every stored image was "a drawing". The card decided
photo-vs-sheet by comparing its image with that drawing, so stored photos were
shrunk into a sheet frame, while model-numbered drawings in the repo
(`/images/paramount/1668h22259.webp` — all twelve checked are drawings) were
cropped like photos. Now:

- `pickDrawing()` tests only the part after the bucket, and also knows sales
  sheets (`-SALES`, `/previews/`).
- `isDrawingImage()` (`src/lib/image-alt.ts`) decides how an image is drawn: a
  file named for a room or the exterior is a photo (cropped to fill); a sheet,
  a drawing or a bare model number is shown whole. The card, the plan hero and
  the plan gallery all use it.
- The plan gallery puts photos before drawings, renders 12 tiles and a
  "Show all N images" button (the lightbox still pages through every image),
  and is headed "<home> photos & floor plan" when it has photos.
- Alt text and the hero's structured data carry the footprint
  ("Westbrook 16×76 single wide home — kitchen (photo 3 of 40)").
  `primaryImageOfPage` is an `ImageObject` with that caption,
  `representativeOfPage`, and `creditText`/`creator` naming Champion Home
  Builders (credit, not a licence claim). `Product.image` is capped at 20.
- The image sitemap lists every photo of a home (up to 60), from
  `getSupabasePlanImages()`, which reuses the catalogue list read; before, the
  list carried no gallery and each home was listed with its card image only.

**Still drawing-only on 2026-12-03** (Champion's photo library has no photo of
the model): most 14' and 16' Aspire singles, Casper, Jackson, Pierre, Henderson,
Madison, Monroe, Bayfield, Sheridan, Sundance, Ventura, Thornton, Shelby,
Warren, Appleton, Georgetown, Baldwin, Broomfield, Berkley, the Prime reverse
aisles and several Prime singles. Some of these families have photos of a
sister length (the Lincoln 28×52 for the 28×48 and 28×56); using one as the
card needs a "shown: the 28×52" label and Kyle's say-so, so it is not done.

`tests/floor-plan-photos.test.ts` pins the bucket-name case, the photo/drawing
split, the footprint in alt text, and the migration's rules (only stored
photos, filename model = plan model, guarded banner updates).


# Home-size pages, Ohio and Michigan pages (competitor review, 2026-12-12)

From the 2026-12-11 competitor review: Champion Homes Center (Topeka) takes size
searches ("14x60", "double wide floor plans") and "clearance mobile homes" with
thin pages. Kyle (2026-12-12): build all the website changes, and we deliver to
every Ohio and Michigan county within about 100 miles.

- **`/home-sizes` and `/home-sizes/<WxL>`** (`src/lib/home-sizes.ts`). A size gets
  a page only with three or more HUD-code plans in the catalogue (counted
  2026-12-12; 14×60 has three). Box size comes from the CMS width/length, else
  the first four digits of the Champion model code; a plan with neither (some
  named Prime rows) is left out rather than guessed. Every number on the pages
  is computed from the plans; copy is written per width class, never per size.
  Linked from the homepage ("Mobile Homes for Sale in Indiana, by Size"), the
  single/double-wide pages ("Shop by size"), the footer and Ava. Do not add a
  size with one or two plans: that is a doorway page.
- **`/locations/ohio` and `/locations/michigan`** (`StateServicePage.tsx`): one
  page per state, never one per county. Counties are those whose seat is within
  about 100 miles in a straight line; no per-county mileage is published.
  Ohio: the Division of Industrial Compliance (since 2018-01-21, replacing the
  Ohio Manufactured Homes Commission) licenses installers and inspects; zoning
  is local. Michigan: new HUD-code homes are installed under HUD's installation
  program (since 2017-05-15), the installer pulls local permits, LARA's Mobile
  Home Section runs the state act. Sources are in each page's header comment.
- **Clearance page title** now reads "Clearance & Overstock Mobile Homes in
  Indiana"; the page itself (the Churchill) is unchanged.
- `tests/home-sizes.test.ts` holds the box-size rules, the registry entries, no
  dollar figures or site-work claims, and the state pages' sources and notice.
- **Waiting on Kyle:** walk-through videos of the lot's model homes (the plan and
  showroom pages will embed them), and the Google listing work in the strategy
  doc (reviews, photos, categories, Ohio/Michigan service areas).
