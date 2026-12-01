// Locally-authored blog posts, merged with CMS posts in api-content.ts.
// Use for editorial content published from the repo (reviewed in a PR) rather
// than through the external CMS admin. Keep claims consistent with site copy:
// NO dollar figures for home prices — not even ranges (Kyle, 2026-08-16);
// quotes are line-item, "contact for pricing". Ancillary contractor costs
// (delivery, setup, site work) may cite ranges. Site work / setup is done by
// the buyer's own contractors — never claim FDHC performs setup or site work.

import type { ApiBlogDetail } from "./api-content";

/**
 * A post may carry `publishAt` (an ISO instant) to be scheduled: it stays out
 * of every published list — the blog index, the post route, the sitemap and
 * the page registry — until a deployment BUILT at or after that instant.
 * The cut-off is the build time (`SITE_BUILT_AT`, set in next.config.ts), not
 * the request time, so the server and the browser bundle always agree and a
 * scheduled post appears everywhere at once. Publishing on the day therefore
 * takes a production build after `publishAt` (a merge or a redeploy).
 */
export type LocalBlogPost = ApiBlogDetail & { publishAt?: string };

export const allLocalBlogPosts: LocalBlogPost[] = [
  {
    slug: "champion-vs-clayton-homes",
    title: "Clayton vs. Champion Homes: Which Is Better? (2026 Guide)",
    excerpt:
      "Both build quality homes to the same HUD code. The real differences are what you can compare, who you buy from and how the deal is put together. An honest side-by-side guide for northeast Indiana buyers weighing Champion and Clayton.",
    image: "/images/homepage/double-wide-exterior.webp",
    date: "August 17, 2026",
    html: `
<p><strong>Short answer:</strong> Neither brand is simply better. Champion and Clayton both build new homes to the same federal HUD code (or the state code for modular homes), inspected during construction. The differences that matter are the specific model you compare, who sells it to you, and whether the quote is itemized and leaves you free to pick your own lender and contractors.</p>
<p>If you&rsquo;re shopping for a new manufactured home (most people still call it a mobile home) in northeast Indiana, two names come up fast: <strong>Clayton</strong> and <strong>Champion</strong>. Both build homes to the same federal HUD code, and both are big, established builders. The real differences are in <em>what you can compare, who you buy from, and how the deal is put together.</em> Here&rsquo;s an honest breakdown, written by a Champion dealer, so read it with that in mind and check every point against the quotes you get.</p>

<h2>Who they are</h2>
<ul>
  <li><strong>Clayton Homes</strong> is one of the largest builders of factory-built homes in the country and is owned by Berkshire Hathaway. Clayton builds its own family of brands and sells them mainly through company-owned Clayton Homes retail centers, with affiliated companies offering mortgages and insurance. The closest one to us is on State Road 8 in Garrett.</li>
  <li><strong>Champion Homes</strong> is one of the largest producers of factory-built housing in North America. Champion sells through independent dealers. Factory Direct Homes Center is one of them: an owner-operated dealership in Auburn, run by Kyle Dudgeon, selling Champion&rsquo;s <a href="/champion-homes">Aspire, Prime and Redman series</a>, built at Champion&rsquo;s Indiana plants, most of them 30 miles away in Topeka.</li>
</ul>

<h2>Build quality: honestly, both are strong</h2>
<p>Every new manufactured home from either builder is built to the federal HUD code, inspected during construction, and carries a HUD label and a data plate. Modular homes from either are built to the state building code instead. Neither brand is a gamble on construction. What varies is the specific model and the options on it, so compare <em>homes</em>, not brands.</p>

<h2>How to compare two homes side by side</h2>
<p>Pick two homes of similar size and layout, one from each builder, and put these on a sheet next to each other. Every item is on the data plate, the spec sheet or the quote:</p>
<ul>
  <li><strong>Thermal zone, wind zone and roof load zone</strong> on the data plate. Northeast Indiana needs the right thermal zone and a roof rated for our snow load.</li>
  <li><strong>Insulation</strong> in the walls, floor and ceiling, and the window type.</li>
  <li><strong>Wall and ceiling finish</strong>: taped and textured drywall or vinyl-covered panels, and the ceiling height.</li>
  <li><strong>Roof pitch, siding and shingles</strong>, which drive both looks and upkeep.</li>
  <li><strong>Kitchen and bath</strong>: cabinet construction, countertops, appliances, and whether the photos show the standard package or options.</li>
  <li><strong>Warranty</strong>: how long the manufacturer&rsquo;s warranty runs and what it covers.</li>
</ul>
<p>Not sure how to read a plan or a data plate? Ask us at the showroom &mdash; both are explained on the home itself &mdash; and browse <a href="/double-wide-homes">double wides</a> and <a href="/single-wide-homes">single wides</a> with full specs on each page.</p>

<h2>How the purchase is put together</h2>
<p>This is where the two models really differ.</p>
<ul>
  <li><strong>The lender.</strong> When the same company owns the store and an affiliated lender, the store&rsquo;s own financing is usually what&rsquo;s offered first. We don&rsquo;t offer financing at all: we hand you the list of lenders our customers have used, recommend none of them, and you apply to as many as you like. Wherever you buy, compare rates from more than one lender.</li>
  <li><strong>Site work and setup.</strong> At our dealership you hire and pay your own licensed contractors for site work, the foundation and setup, and we give you a contractor list to start from. Other retailers may package some of that into their price. Neither is wrong, but you need to know which you&rsquo;re looking at, or two quotes won&rsquo;t compare.</li>
  <li><strong>The quote itself.</strong> We list the home, each option and delivery as separate lines. Ask every dealer for the same, in writing.</li>
</ul>

<h2>Getting quotes you can actually compare</h2>
<p>A single bottom-line number tells you almost nothing. Before you compare two dealers, make sure both quotes answer the same questions:</p>
<ul>
  <li>Is delivery included, and from which plant?</li>
  <li>Is setup included: blocking, leveling, tie-downs, joining the sections?</li>
  <li>Are air conditioning, skirting, steps and gutters included or extra?</li>
  <li>Which options are on the home in the photos, and which are on the home in the quote?</li>
  <li>Which fees appear only at signing?</li>
</ul>
<p>Our <a href="/blog/how-to-read-manufactured-home-quote">guide to reading a manufactured home quote</a> goes deeper, and <a href="/guides/pricing">how our pricing works</a> shows what goes on each line of ours.</p>

<h2>How to decide</h2>
<p>If you want one company handling the store, the home and the financing, a company-owned store is built for that. If you want the Champion lineup, an itemized quote, and the freedom to choose your own lender and contractors, that&rsquo;s how we work. Either way, walk through homes in person, compare the same items on both, and get every cost in writing before you sign.</p>

<h2>FAQ</h2>
<h3>Is Champion or Clayton better quality?</h3>
<p>Both build to the same federal HUD code (or the state building code for modular homes), are inspected during construction, and carry manufacturer warranties. Compare specific models: insulation, wall finish, roof, windows and warranty matter more than the brand name.</p>
<h3>Are Champion homes mobile homes?</h3>
<p>&ldquo;Mobile home&rdquo; is the everyday name. Strictly, it means a home built before June 15, 1976. New Champion single wides and double wides are HUD-code manufactured homes, which is what most people mean when they search for a new mobile home.</p>
<h3>Is Factory Direct Homes Center a Clayton dealer?</h3>
<p>No. We&rsquo;re an independent, authorized <strong>Champion Homes</strong> dealer in Auburn, Indiana, selling Champion&rsquo;s Aspire, Prime and Redman series.</p>
<h3>Can I compare Champion homes in person near Fort Wayne?</h3>
<p>Yes. Our Auburn showroom is about 25 minutes from Fort Wayne. Browse our <a href="/floor-plans">Champion floor plans</a> or <a href="/design-your-home">design your home online</a>, then <a href="/contact-us">visit us</a> to walk through homes in person.</p>
`,
  },
  {
    slug: "how-to-read-manufactured-home-quote",
    title: "How to Read a Manufactured Home Quote: Line-Item vs. Bundled Pricing",
    excerpt:
      "Two dealers can quote what looks like the same home and mean very different things. Here's how to read a manufactured home quote line by line — and the questions to ask before you sign.",
    image: "/images/homepage/feature-financing.webp",
    date: "August 17, 2026",
    html: `
<p>The most important skill when buying a manufactured home isn't picking the floor plan — it's <strong>reading the quote</strong>. Two dealers can quote what looks like the same home and mean very different things. Here's how to tell what you're actually paying for.</p>

<h2>Bundled pricing vs. line-item pricing</h2>
<ul>
  <li>A <strong>bundled</strong> quote gives you one big number — home, delivery, setup, and sometimes site work rolled together. It looks simple, but you can't see what each piece costs, which makes it impossible to compare dealers or know where you could save.</li>
  <li>A <strong>line-item</strong> quote breaks it out: the home, each factory option, delivery, and setup, each priced separately. That's how we quote at Factory Direct Homes Center — so you see exactly what you're paying for and can compare us honestly against anyone.</li>
</ul>

<h2>The costs every buyer should ask about — separately</h2>
<ul>
  <li><strong>The home itself</strong> — the base plan plus the factory options you choose.</li>
  <li><strong>Delivery</strong> from the factory to your site — distance matters, which is why being 30 miles from Champion's Topeka plant keeps this line low.</li>
  <li><strong>Setup &amp; installation</strong> — leveling, anchoring, utility hookups, and the marriage line on multi-section homes.</li>
  <li><strong>Site work</strong> — pad or foundation, utilities, driveway. <em>This is the big one.</em> In our model, you hire your own licensed contractors for site work, which is where many buyers save the most money versus a dealer marking it up inside a bundle.</li>
</ul>

<h2>Questions to ask any dealer before you sign</h2>
<ol>
  <li>Can I see this quote broken out line by line?</li>
  <li>What exactly is included in "setup"?</li>
  <li>Is site work included or separate — and can I use my own contractor?</li>
  <li>Are there any fees not shown here?</li>
</ol>
<p>A dealer who gladly itemizes everything is a dealer you can trust. One who won't is telling you something. <a href="/contact-us">Contact us for a line-item quote</a> on any floor plan — you'll see every number.</p>

<h2>Learn more</h2>
<p>Our <a href="/guides/pricing">pricing guide</a> explains how line-item pricing works, the <a href="/guides/buyers-guide">complete buyer's guide</a> walks the whole process, and the <a href="/guides/site-work">site work guide</a> covers what you or your contractor handle before the home arrives.</p>
`,
  },
  {
    slug: "road-to-housing-act-manufactured-homes-2026",
    title: "New Federal Law Expands Access to Affordable Manufactured Homes: What the ROAD to Housing Act Means for Indiana, Ohio & Michigan Buyers",
    excerpt:
      "The 21st Century ROAD to Housing Act modernizes manufactured housing at the federal level — a new definition, expanded financing, and community grants. Here's what it means for buyers across our Indiana, Ohio, and Michigan service area.",
    image: "/images/homepage/double-wide-exterior.webp",
    date: "August 17, 2026",
    html: `
<p>If you've been priced out of a new site-built home, there's real news worth your attention. A sweeping, bipartisan federal housing law — the <strong>21st Century ROAD to Housing Act</strong> — took effect in July 2026, and one of its central goals is to make manufactured homes more affordable, easier to finance, and more widely accepted. For families across our Indiana, Ohio, and Michigan service area, it's one of the most significant changes to factory-built housing in decades. Here's a plain-English breakdown of what changed and what it means for you.</p>

<h2>What the ROAD to Housing Act actually does</h2>
<p>The law is a broad package aimed at reducing the barriers that keep housing expensive and in short supply. Several of its provisions speak directly to manufactured and modular homes:</p>
<ul>
  <li><strong>A modernized definition of "manufactured home."</strong> For decades, federal law defined a manufactured home as a house built <em>on a permanent steel chassis</em>. The Act rewrites that to "<strong>with or without a permanent chassis</strong>" — a long-sought change that lets these homes look, sit, and finance more like traditional site-built houses.</li>
  <li><strong>Lower costs.</strong> Removing the required steel chassis on eligible homes is projected by the bill's analysts to cut construction costs by roughly <strong>$5,000 to $10,000 per home</strong> nationally — savings that can put ownership within reach for more families.</li>
  <li><strong>Expanded financing.</strong> The law raises FHA Title I loan limits for manufactured homes and home improvements, extends that financing to accessory dwelling units (ADUs), and directs HUD to review its construction-financing programs to remove barriers for modular and manufactured-home builders.</li>
  <li><strong>Support for communities.</strong> It authorizes grants to preserve and improve manufactured-home communities, support resident-owned communities, and help replace very old homes with safe, energy-efficient new ones.</li>
</ul>

<h2>Why this matters in Ohio, Indiana, and Michigan</h2>
<p>Demand for factory-built housing is already surging across the region. In Ohio alone, the Department of Commerce's Manufactured Homes Program reported receiving <strong>as many manufactured-home park applications in 2024 as in the previous five years combined</strong>, with roughly 1,500 operating communities and more than 111,000 home sites statewide. Nationwide, more than 20 million Americans already call a manufactured home their own.</p>
<p>The reason is simple: factory-built homes cost far less per square foot than new site-built construction, and they're built under a federal quality-control code in a climate-controlled plant. The ROAD to Housing Act leans into that momentum — making the homes easier to finance and, over time, more house-like in appearance and placement.</p>

<h2>What "chassis-free" homes mean for buyers — and a caution</h2>
<p>The new definition is a green light for a category of home that installs on a permanent foundation and reads, to most eyes, as a conventional house — while keeping the cost advantages of factory construction. One important detail from the law: <strong>each state must certify that it treats chassis-free homes on par with traditional HUD-code manufactured homes</strong> for financing, sale, installation, and title. States that don't certify must prohibit the sale of those homes within their borders, so exactly how and when these appear will depend on Indiana, Ohio, and Michigan completing that process. We're watching it closely and will help you understand which options are available for your location as the rules roll out.</p>
<p>In the meantime, today's HUD-code <a href="/floor-plans">Champion manufactured homes</a> and IRC-code <a href="/guides/manufactured-vs-modular">modular homes</a> already deliver the affordability and quality this law is built to expand — you don't have to wait to take advantage of factory-direct pricing.</p>

<h2>How Factory Direct Homes Center fits in</h2>
<p>We're an authorized Champion Homes dealer in Auburn, Indiana, about 30 miles from Champion's Topeka plant. That means short freight distances, direct access to the full Aspire, Prime, and Redman lineups, and factory-direct pricing quoted line by line, so you see exactly what you're paying for with no hidden markups.</p>
<p>On financing, we do not lend, broker or pull credit — buyers apply directly to the lender of their choice, across chattel (home-only) loans, land-home packages and conventional mortgages. As the Act's expanded FHA options take shape, they will be available through the same lenders on the list we hand you. Our <a href="/financing">financing page</a> walks through how each loan type works.</p>
<p>And as always, site work — foundation or pad, utilities, and driveway — is handled by <strong>your own licensed contractors</strong>, which is where many buyers save real money versus dealer-bundled site work. We're glad to share a list of licensed and insured contractors past customers have used.</p>

<h2>The bottom line</h2>
<p>The 21st Century ROAD to Housing Act is a clear signal from Washington that factory-built housing is a serious answer to the affordability crisis — not a fallback. For buyers across northeast Indiana, northwest Ohio, and southern Michigan, it means more financing options and, in time, more home styles to choose from. If you've been wondering whether a new manufactured or modular home is the right move, this is a good moment to start the conversation.</p>

<h2>FAQ</h2>
<h3>Is the ROAD to Housing Act in effect now?</h3>
<p>Yes — the law took effect in 2026. Some provisions, like the new chassis-free home category, depend on federal rulemaking and state certification, so they'll phase in over the coming months. Financing and community-grant provisions are moving forward now.</p>
<h3>Does the new law change how much a home costs at Factory Direct?</h3>
<p>The chassis-free provision is projected to lower construction costs on eligible homes nationally, but exact pricing always depends on the model, size, and options you choose. We quote every home line by line — <a href="/contact-us">contact us</a> for current factory-direct pricing on any floor plan.</p>
<h3>Do you serve Ohio and Michigan buyers?</h3>
<p>Yes. We deliver across northeast Indiana, northwest Ohio (including the <a href="/locations/toledo">Toledo</a> area), and southern Michigan (including <a href="/locations/kalamazoo">Kalamazoo</a>). See our <a href="/locations">locations page</a> for the full service area.</p>
<h3>Where can I learn the basics before I buy?</h3>
<p>Start with our <a href="/guides/buyers-guide">complete buyer's guide</a>, then browse <a href="/floor-plans">our Champion floor plans</a> and <a href="/contact-us">reach out</a> when you're ready to see homes in person at our Auburn showroom.</p>

<p style="font-size:0.85em;margin-top:2rem"><em>Sources: <a href="https://www.limaohio.com/top-stories/2026/08/16/manufactured-housing-law-expands-access-to-affordable-homes/" target="_blank" rel="noopener noreferrer">Lima News — "Manufactured housing law expands access to affordable homes"</a>; U.S. Senate Committee on Banking, Housing, and Urban Affairs, 21st Century ROAD to Housing Act section-by-section summary. This article is general information, not legal or financial advice.</em></p>
`,
  },
  {
    slug: "manufactured-home-cost-indiana",
    title: "How Much Does a Manufactured Home Cost in Indiana? (2026 Guide)",
    excerpt:
      "What actually drives single wide, double wide, and modular home costs in Indiana — the factors dealers don't explain and how line-item pricing works.",
    image: "/images/homepage/hero-banner.webp",
    date: "August 12, 2026",
    html: `
<p><strong>Short answer:</strong> The cost of a new manufactured home in Indiana depends on its size and series, the options you choose, delivery to your site, and the site work you contract yourself: foundation, set-up, utilities and driveway. The surest way to know is a line-item quote for the exact home and options you want; ours lists each of those on its own line.</p>
<p>If you've searched for manufactured home prices in Indiana, you've probably noticed something frustrating: almost nobody publishes real numbers. Dealers advertise "affordable homes" and then make you sit through a sales pitch to learn what anything costs. We think you deserve better context before you ever pick up the phone — so here is an honest look at what manufactured and modular homes actually cost in Indiana in 2026, what drives the price up or down, and how to read a quote so you know exactly what you're paying for.</p>

<h2>What drives manufactured home prices in Indiana in 2026</h2>
<p>Where a new home lands in your budget depends mostly on the size and construction type:</p>
<ul>
  <li><strong>Single wide homes (500&ndash;1,200 sq ft):</strong> the most affordable path to a new home. These are efficient, smartly designed homes for first-time buyers, downsizers, or rental land placements.</li>
  <li><strong>Double wide homes (1,000&ndash;2,400 sq ft):</strong> the mid-range of the market. Sectional homes like the Brighton and Silverton series offer multiple living areas and layouts that rival site-built houses.</li>
  <li><strong>Modular homes (1,000&ndash;2,500+ sq ft):</strong> the top of the range. Built to Indiana's IRC residential code and placed on permanent foundations, these are financed and appraised like site-built homes.</li>
</ul>
<p>Every home is different — options, finishes, and current factory pricing all move the number. That's why we quote each home individually rather than publishing a price sheet that would be out of date in a month. <a href="/contact-us">Ask us for a quote</a> and you'll get real, current numbers for the exact floor plan you want.</p>

<h2>What actually drives the price</h2>
<h3>1. Square footage and sections</h3>
<p>The biggest single factor. A second section (making a single wide into a double wide) adds structure, transport, and assembly cost — but also dramatically more living space per dollar than site-built construction.</p>
<h3>2. HUD code vs. IRC modular construction</h3>
<p>Manufactured homes are built to the federal HUD code on a steel chassis; modular homes are built to the same Indiana residential code as a site-built house. Modular costs more up front but opens up conventional mortgages and typically appraises like site-built housing.</p>
<h3>3. Options and finishes</h3>
<p>Upgraded kitchens, drywall throughout, energy packages, porches, and exterior upgrades each move the price. Champion's option catalog is deep — this is where two homes with the same floor plan can differ by five figures.</p>
<h3>4. Freight distance from the factory</h3>
<p>Here's an advantage of buying in northeast Indiana: Champion builds homes at its plant in Topeka, IN — about 30 miles from our Auburn showroom. Homes that travel 30 miles cost less to deliver than homes that travel 300, and that saving lands in your quote.</p>

<h2>The costs that are NOT in the home price</h2>
<p>Any honest cost guide has to mention these, because they surprise buyers everywhere:</p>
<ul>
  <li><strong>Land</strong> — owned, purchased, or a leased community lot.</li>
  <li><strong>Site work</strong> — foundation or pad, utility connections, driveway, and grading. In our model, <strong>you hire your own licensed contractors</strong> for site work and setup. Most buyers save money this way compared to dealer-bundled site work, and we can share a list of licensed and insured contractors past customers have used.</li>
  <li><strong>Permits</strong> — pulled by you or your contractor; county requirements vary across Indiana.</li>
  <li><strong>Taxes and title/registration fees.</strong></li>
</ul>

<h2>How line-item pricing protects you</h2>
<p>Most dealers quote one bundled number, which makes it impossible to tell what the home costs versus what the extras cost. We quote line by line: the home, the options, the delivery. You see each number, you can compare fairly against any other dealer, and you stay in control of the parts of the project — like site work — where hiring your own contractor saves money. Read more in our <a href="/guides/pricing">pricing guide</a>.</p>

<h2>Financing a manufactured home in Indiana</h2>
<p>Financing is often easier than buyers expect. We do not arrange it — you pick your own lender from the full list we hand you, covering chattel (home-only) loans, land-home packages and conventional mortgages. Our <a href="/financing">financing page</a> and <a href="/guides/financing">financing guide</a> walk through the options and what lenders look for.</p>

<h2>FAQ</h2>
<h3>Is a manufactured home cheaper than building on-site in Indiana?</h3>
<p>Almost always, per square foot. Factory construction avoids weather delays, bulk-buys materials, and builds with repeatable quality control. That's how a 1,500 sq ft double wide can cost a fraction of a comparable site-built home.</p>
<h3>Do manufactured homes hold their value?</h3>
<p>Modern HUD-code and IRC-code homes hold value well, especially on permanent foundations on owned land. Modular homes appreciate similarly to site-built houses.</p>
<h3>What's the cheapest way to get into a new home?</h3>
<p>A single wide on land you already own or a leased lot is usually the lowest total cost of entry for new construction in Indiana.</p>
<h3>How do I get an exact price?</h3>
<p>Pick a floor plan from our <a href="/floor-plans">70+ Champion floor plans</a> and <a href="/contact-us">request a quote</a>, or visit the showroom at 1211 IN-8, Auburn, IN. You'll get current, line-item numbers for exactly the home and options you want — no pressure, no bundled mystery pricing.</p>
`,
  },
  // ── December 2026 week (Kyle, 2026-12-01: one post a day, Tue 1 – Sun 6).
  // Subject posts only (no town posts — see AGENTS.md). Facts come from the
  // site's own vetted copy (business.ts, exterior-options.ts, AGENTS.md) and
  // public sources: HUD's construction standards, 24 CFR 3280.305 (wind and
  // roof load zones) and 3280.506 (thermal zones; a home may not be installed
  // in a colder zone than it was built for). No dollar figures, no lender names.
  {
    slug: "order-manufactured-home-winter-spring-move-in",
    title: "Ordering a Manufactured Home This Winter for a Spring Move-In",
    excerpt:
      "Every Champion home is built to order, so the months before spring are when the paperwork, the land and the order come together. What to do in December, January and February so a spring move-in is realistic.",
    image: "/images/homepage/hero-banner.webp",
    date: "December 1, 2026",
    publishAt: "2026-12-01T13:00:00Z",
    html: `
<p><strong>Short answer:</strong> Yes. In northeast Indiana, winter is a good time to order a manufactured home. Every Champion home is built to order and typically takes 8 to 12 weeks from order to move-in, so a home ordered in December or January can be ready for a spring move-in. Use the winter for the quote, financing, permits and booking contractors; the foundation work waits for the ground and the weather.</p>
<p>Most people start shopping for a home when the weather turns warm. That is also when everyone else does. Because every Champion home is built to order, the months before spring are the best time to get the slow parts out of the way, so the home, the land and the paperwork are ready together.</p>

<h2>Why winter is a good time to order</h2>
<p>From the day you order to the day you move in typically takes <strong>8 to 12 weeks</strong>. The plant builds your home to the floor plan and options on your order; nothing is pulled off a lot. Spring and summer are the busy season for factory build slots and for the contractors who prepare sites. An order placed in winter is in line before the rush, and a home ordered in December or January can realistically be on its foundation in spring.</p>

<h2>What you can do while the ground is frozen</h2>
<ul>
  <li><strong>Choose the home.</strong> Walk the Champion model homes on our Auburn lot (book a time so someone is free to show you around), and narrow the <a href="/floor-plans">floor plans</a> to two or three.</li>
  <li><strong>Get a line-item quote.</strong> The home, each option and delivery on separate lines, so you know what you are deciding on. <a href="/blog/how-to-read-manufactured-home-quote">Here is how to read one.</a></li>
  <li><strong>Line up financing.</strong> We don&rsquo;t offer financing. We hand you the list of lenders our customers have used and recommend none of them; apply to as many as you like, and start early, because approval takes time.</li>
  <li><strong>Start the permits.</strong> Find out which office answers for your land. Inside many towns it is the town, not the county. Our <a href="/locations">location pages</a> name the offices for each area we serve.</li>
  <li><strong>Talk to contractors.</strong> You hire your own licensed contractors for the site, foundation, utilities and set-up. Get them booked before spring fills their calendars.</li>
</ul>

<h2>What usually waits for the thaw</h2>
<p>Digging and concrete are where winter slows things down. Footings and piers go below the frost depth your county building department sets, and your foundation contractor will tell you when ground and weather allow the work. Ask the county health department whether septic soil evaluations can be done in winter where your land is; in several counties the septic approval comes before the building permit.</p>
<p>So plan the order around the site, not the other way round: settle when the foundation can be ready, then time the order so the home ships to a finished site.</p>

<h2>A sample winter-to-spring timeline</h2>
<ol>
  <li><strong>December:</strong> visit the lot, pick a plan, get a quote, apply to lenders.</li>
  <li><strong>January:</strong> confirm zoning and permits for your parcel; book the foundation, septic and utility contractors.</li>
  <li><strong>February:</strong> place the order once financing and the site schedule line up.</li>
  <li><strong>Spring:</strong> site work as the ground allows; delivery to the finished foundation; your set-up contractor finishes the home.</li>
</ol>
<p>Every site is different, so treat this as a shape, not a promise. The <a href="/guides/delivery-and-setup">delivery and set-up guide</a> walks each step.</p>

<h2>FAQ</h2>
<h3>Can a manufactured home be delivered in winter?</h3>
<p>Delivery depends on the route and the site being ready and reachable, not the season itself. Freight is quoted per route as its own line on your quote. The foundation has to be finished first, and that is the part winter affects.</p>
<h3>How long does it take from order to move-in?</h3>
<p>Typically 8 to 12 weeks from order to move-in, depending on the plant&rsquo;s schedule and how ready your site is.</p>
<h3>Where are the homes built?</h3>
<p>Aspire and Redman homes are built at Champion&rsquo;s Topeka, Indiana plant, 30 miles from our showroom. Prime homes are built at Champion&rsquo;s Decatur, Indiana plant.</p>
`,
  },
  {
    slug: "manufactured-home-data-plate-thermal-zone",
    title: "Reading a Manufactured Home’s Data Plate Before an Indiana Winter",
    excerpt:
      "Every new HUD-code home carries a data plate and a heating certificate. Here is what the thermal, wind and roof load zones on them mean, and how to check a home is built for where it will stand.",
    image: "/images/homepage/double-wide-exterior.webp",
    date: "December 2, 2026",
    publishAt: "2026-12-02T13:00:00Z",
    html: `
<p><strong>Short answer:</strong> Before a new manufactured home goes on land in northeast Indiana, check three lines on its data plate and heating certificate: the thermal zone, the wind zone and the roof load (snow) zone. Under HUD&rsquo;s standards a home may not be installed in a thermal zone colder than the one it was built for, so the map on its certificate must cover your county.</p>
<p>Every new HUD-code manufactured home carries a <strong>data plate</strong>, usually inside a kitchen cabinet, near the electrical panel or in a bedroom closet. It is the home&rsquo;s birth certificate: who built it, where, to which version of the code, and for what conditions. In a northeast Indiana winter, three lines on it matter more than any brochure.</p>

<h2>The thermal zone: built for the cold where it will stand</h2>
<p>HUD&rsquo;s construction standards divide the country into thermal zones (the Uo Value Zones in 24 CFR 3280.506), and each home is insulated to meet one. The home&rsquo;s heating certificate names its zone, with a map. The rule that matters to a buyer is simple: <strong>a home may not be installed in a thermal zone colder than the one it was designed for.</strong></p>
<p>So check two things: which zone the certificate names, and that the map shows your county inside it. If you are comparing two homes, compare the insulation in the walls, floor and ceiling as well. The spec sheet lists it, and it is the same comparison you would make on any house.</p>

<h2>The wind zone</h2>
<p>The data plate also names the wind zone the home is built for. The HUD standards set three (Zones I, II and III, in 24 CFR 3280.305), with the stronger zones covering coastal areas. The map on the data plate shows which counties each zone covers. Check that your county falls inside the zone the home was built for.</p>

<h2>The roof load zone: snow</h2>
<p>The roof is built for a design snow load set by zone: North, Middle or South on the HUD map, with the North zone carrying the heaviest load. The data plate names the zone, and the map beside it shows where it applies. In a snowy winter this is the line that tells you the roof was engineered for where the home will stand, so find your county on that map too.</p>

<h2>What else is on the plate</h2>
<ul>
  <li>The manufacturer and the plant where the home was built. For us that is Champion, in Topeka for Aspire and Redman, and in Decatur for Prime.</li>
  <li>The date of manufacture and the serial number, which match the HUD certification label on each section.</li>
  <li>The list of factory-installed appliances.</li>
  <li>A reference to the set-up instructions, which your set-up contractor follows along with the local code.</li>
</ul>

<h2>Modular homes are different</h2>
<p>A modular home is built to the state building code, not the HUD code, and carries a state label instead of a HUD data plate. Its insulation and loads are checked under that code and by your local building department. Our <a href="/guides/manufactured-vs-modular">manufactured vs. modular guide</a> covers the rest of the difference.</p>

<h2>FAQ</h2>
<h3>Where is the data plate in a manufactured home?</h3>
<p>Usually inside a kitchen cabinet door, near the main electrical panel, or in a bedroom closet. Ask us to show it on any model home on the lot.</p>
<h3>Can a home built for a warmer zone be placed in Indiana?</h3>
<p>Not if Indiana is colder than the zone it was designed for: HUD&rsquo;s standards say a home must not be installed in a thermal zone colder than its design zone. Check the zone and map on the heating certificate.</p>
<h3>Can I see the zones before I order?</h3>
<p>Yes. Ask for the spec sheet on any plan you are considering, and compare the insulation and zones line by line.</p>
`,
  },
  {
    slug: "touring-manufactured-model-home-northeast-indiana",
    title: "Touring a Model Home in Northeast Indiana: What to Check Before You Order",
    excerpt:
      "A model home is the one chance to judge a floor plan with your own feet. A room-by-room list of what to check on the lot, and the questions to ask so the home you order matches the one you walked.",
    image: "/images/options/islands-2.webp",
    date: "December 3, 2026",
    publishAt: "2026-12-03T13:00:00Z",
    html: `
<p><strong>Short answer:</strong> On a model-home tour, walk every room with your furniture sizes in mind, ask which features are standard and which are options, and get your quote written for the home you want. In northeast Indiana you can walk Champion model homes on our lot at 1211 IN-8 in Auburn, just off I-69 north of Fort Wayne. Book a time so someone is free to show you around.</p>
<p>Photos and floor plans only go so far. The walk-through Champion model homes on our Auburn lot are the one place to judge a layout with your own feet before you order. Here is what to look at, room by room, so you leave knowing which plan fits and which options you actually want.</p>

<h2>Before you go</h2>
<ul>
  <li><strong>Plan the drive.</strong> The lot is in Auburn, on State Road 8 just off I-69. Coming from <a href="/locations/fort-wayne">Fort Wayne</a>, <a href="/locations/kendallville">Kendallville</a> or <a href="/locations/angola">Angola</a>, our location pages list the permit offices for your area too.</li>
  <li><strong>Book a time.</strong> Walk-ins are welcome, but an appointment means someone is free to show you around and answer questions. Call or use the <a href="/showroom">showroom page</a>.</li>
  <li><strong>Bring your measurements:</strong> the size of your lot, and of the furniture you are keeping (the couch, the bed, the dining table).</li>
  <li><strong>Shortlist two or three plans</strong> from the <a href="/floor-plans">floor plans</a> so you know which models to compare.</li>
</ul>

<h2>Room by room</h2>
<h3>Kitchen</h3>
<p>Stand where you would cook. Count the steps between sink, range and refrigerator, open the cabinets and drawers, and check the counter space either side of the sink. If an island is shown, ask whether it is standard or an option on that plan.</p>
<h3>Living room</h3>
<p>Picture your couch and TV: where do the windows and doors fall, and is there a wall long enough for both? Look at where the light comes in at the time of day you would use the room.</p>
<h3>Bedrooms and closets</h3>
<p>Lie the bed out in your head against the walls. Check closet depth and the space between the bed and the door. In a split plan, notice how far the main bedroom is from the others.</p>
<h3>Bathrooms and laundry</h3>
<p>Check the shower or tub size, the storage, and where the laundry sits: near the bedrooms, or by the back door where muddy boots come in.</p>
<h3>The whole house</h3>
<p>Walk from the front door to every room. Notice hallway widths, ceiling height and where the doors swing. Those are the things you live with every day and cannot change after the order.</p>

<h2>Standard or option? Ask about everything you like</h2>
<p>A model home often carries options: a different counter, an island, upgraded flooring, a porch package. Ask which features are standard on that plan and which are options, and get your quote written for the home you want, line by line. Champion&rsquo;s Prime series comes with a fixed feature set; Aspire offers a longer list of options. <a href="/blog/champion-aspire-vs-prime">Our post on the two series</a> explains the difference.</p>

<h2>Outside</h2>
<p>Look at the siding, shutters, roof and front door. You can try colours afterwards in our <a href="/design-your-home">Design Your Home</a> tool. Remember that the foundation, steps, skirting and landscaping on the lot are site work: on your land, your own contractors build those.</p>

<h2>FAQ</h2>
<h3>Do I need an appointment to see the model homes?</h3>
<p>Appointments are preferred so someone is free to walk you through, but walk-ins are not turned away.</p>
<h3>Is the home I order exactly like the model?</h3>
<p>Only if you order the same plan with the same options. Ask which features on the model are options, and make sure your quote lists the ones you want.</p>
<h3>Can I see a plan that isn&rsquo;t on the lot?</h3>
<p>Most floor plan pages have the drawing, photos where Champion has them, and the sales sheet, and you can draw the exterior in Design Your Home. Walking a similar-sized model on the lot helps you picture it.</p>
`,
  },
  {
    slug: "buying-land-for-manufactured-home-indiana",
    title: "Buying Land for a Manufactured Home in Indiana: Questions Beyond Zoning",
    excerpt:
      "Zoning is only the first question. Before you buy a lot for a new home, find out who issues the permits, how the home gets sewer or septic, water and power, whether the ground floods, and how a long load reaches it.",
    image: "/images/homepage/feature-find-land.webp",
    date: "December 4, 2026",
    publishAt: "2026-12-04T13:00:00Z",
    html: `
<p><strong>Short answer:</strong> Before you buy land for a manufactured home in Indiana, find out who issues the permits for that parcel (a town or the county), whether covenants restrict the home, how it gets sewer or a septic system the county health department approves, where water and power come from, whether it sits in a mapped flood zone, and whether a long delivery load can reach it.</p>
<p>Most land advice for manufactured homes stops at zoning. Zoning matters, and our <a href="/guides/zoning">zoning guide</a> covers it. But a parcel can be zoned right and still be a hard place to put a home. Ask these questions before you sign for the land, and ask the offices that answer them, because we can tell you who they are but we don&rsquo;t answer for them.</p>

<h2>1. Who issues the permits for this parcel?</h2>
<p>It is not always the county. In Noble County, for example, the county building department lists five towns (Albion, Avilla, Kendallville, Ligonier and Rome City) that issue their own building permits, and the county zoning ordinance does not apply inside them. In Allen County, Huntertown&rsquo;s planning is run by the county&rsquo;s planning department, while New Haven has its own. Find the right office first; everything else follows from it. Our <a href="/locations">location pages</a> name the offices for each area we serve.</p>

<h2>2. Are there covenants or deed restrictions?</h2>
<p>Many subdivisions record covenants that set the type of home, its size, roof pitch or foundation. They bind the lot whatever the zoning says, and some planning offices say plainly that they don&rsquo;t enforce them. Ask for the recorded plat and covenants and read them before you buy.</p>

<h2>3. Sewer or septic?</h2>
<p>If the lot can connect to a town or regional sewer, ask the utility what the connection needs. If it can&rsquo;t, the septic system needs the county health department&rsquo;s approval, usually after a soil evaluation. In several counties that approval comes before the building permit. Soil that won&rsquo;t pass can rule a lot out, so this is the question to ask first on rural land. Around many northern Indiana lakes, regional sewer districts have extended sewers. Ask whether the lot is served.</p>

<h2>4. Water and power</h2>
<p>Town water, or a well? A well needs its own permit from the health department. For electricity, ask the provider for that address what it takes to bring service to the building site. A long run from the road is a cost you want to know before you buy, not after.</p>

<h2>5. Does any of it flood?</h2>
<p>Look the parcel up on FEMA&rsquo;s flood maps and the Indiana Floodplain Information Portal. A mapped flood zone can change where the home may sit and how high it must be set. Work at or near a lake&rsquo;s shoreline can also need approval from Indiana DNR.</p>

<h2>6. Can a long load reach the site?</h2>
<p>A home section is a long, wide, oversize load. Narrow bridges, tight corners, low wires, soft lanes and steep drives all matter. Some counties need a driveway entrance permit from the highway department before they issue the building permit. Tell us how the lot is reached when we quote, and plan a firm, wide approach with your site contractor.</p>

<h2>FAQ</h2>
<h3>Will you check zoning on a parcel for me?</h3>
<p>No. We don&rsquo;t verify zoning or permits for a parcel. We can tell you which office answers for your area, and they give the definitive answer.</p>
<h3>Can I buy a home before I own the land?</h3>
<p>You can get a quote and plan early, but confirm the land&rsquo;s permits, septic or sewer, and access before you place the order.</p>
<h3>Do you deliver to rural land?</h3>
<p>Yes. Freight is quoted per route as its own line on your quote. You hire your own licensed contractors for the site, foundation, utilities and set-up.</p>
`,
  },
  {
    slug: "champion-aspire-vs-prime",
    title: "Champion Aspire vs. Prime: Two Indiana-Built Series Compared",
    excerpt:
      "Aspire and Prime are both Champion homes, built in Indiana, but they are put together differently. One has a long list of options; the other a fixed, value-focused package. How to tell which fits you.",
    image: "/images/options/aspire-color-board.webp",
    date: "December 5, 2026",
    publishAt: "2026-12-05T13:00:00Z",
    html: `
<p><strong>Short answer:</strong> Both are Champion homes built in Indiana. Aspire is built in Topeka and comes with a long list of options; Prime is built in Decatur as a value series with a fixed feature package and no optional upgrades. Choose Aspire to customise the details, Prime for a simpler package with fewer decisions.</p>
<p>We sell three Champion series: <a href="/series/aspire">Aspire</a>, <a href="/series/prime">Prime</a> and <a href="/series/redman">Redman</a>. Aspire and Prime are the two most buyers compare, and the difference isn&rsquo;t quality, it&rsquo;s approach. One is built to be customized; the other is built to a set package.</p>

<h2>Where they are built</h2>
<ul>
  <li><strong>Aspire</strong> (and Redman) homes are built at Champion&rsquo;s plant in <strong>Topeka, Indiana</strong>, 30 miles from our Auburn showroom.</li>
  <li><strong>Prime</strong> homes are built at Champion&rsquo;s plant in <strong>Decatur, Indiana</strong>.</li>
</ul>
<p>Every home in both series is built to order, and both ship straight from the plant to your land.</p>

<h2>Aspire: choose the details</h2>
<p>Aspire is the series for buyers who want to make choices. On the exterior alone, Champion&rsquo;s 2026 Aspire options include:</p>
<ul>
  <li>nine siding colours and two shingle choices;</li>
  <li>shutters or lineals in five styles;</li>
  <li>a choice of four front doors (the six-panel door is standard), plus a patio or atrium door you can add;</li>
  <li>a Black Exterior package and shake gable accents;</li>
  <li>dormers, bays and bump-outs, depending on whether the home is a single wide, a multi-section or modular.</li>
</ul>
<p>Inside, Aspire carries its own option lists for cabinets, counters and flooring. Aspire plans also come in both HUD-code and modular versions of many floor plans.</p>

<h2>Prime: a fixed, value-focused package</h2>
<p>Prime is the value series, built with a set feature package rather than an option list. It comes in its own five siding colours and five shutter colours, with black three-tab shingles, six-panel doors, no-grid windows, and its own cabinets, counters and flooring. There are <strong>no optional upgrades</strong> on Prime. What you see on the spec sheet is what is built, which keeps the choice simple and the quote short.</p>

<h2>Which one fits you?</h2>
<ul>
  <li>Choose <strong>Aspire</strong> if the details matter to you: a particular siding colour, a dormer over the door, an island, an upgraded counter. Or if you want a modular home.</li>
  <li>Choose <strong>Prime</strong> if you want a straightforward package with fewer decisions, and you like its standard features as they are.</li>
</ul>
<p>Either way, compare the specific floor plans: size, layout, insulation and the spec sheet matter more than the series name. Our quotes list the home, each option and delivery as separate lines, so you can see exactly what each choice adds.</p>

<h2>See the difference before you visit</h2>
<p>Our <a href="/design-your-home">Design Your Home</a> tool knows which choices each series offers: pick an Aspire plan and the full option list appears, pick a Prime plan and only Prime&rsquo;s colours do. Then walk similar models on the Auburn lot.</p>

<h2>FAQ</h2>
<h3>Is Prime lower quality than Aspire?</h3>
<p>Both are Champion homes built to the same codes and inspected during construction. Prime is a value series with a fixed feature package; Aspire offers more options. Compare the spec sheets of the plans you are considering.</p>
<h3>Can I add options to a Prime home?</h3>
<p>No. Prime is built to its standard package with no optional upgrades. If you want options, look at Aspire.</p>
<h3>Where are Prime homes built?</h3>
<p>Prime homes are built at Champion&rsquo;s Decatur, Indiana plant. Aspire and Redman are built in Topeka.</p>
`,
  },
  {
    slug: "design-your-manufactured-home-exterior-online",
    title: "Design Your Champion Home’s Exterior Online Before You Visit",
    excerpt:
      "Our Design Your Home tool draws your chosen Champion floor plan from its sales sheet and repaints it as you pick siding, shingles, shutters and doors. What it shows, what it doesn’t, and how to use it to get a better quote.",
    image: "/images/options/hud-exteriors-3.webp",
    date: "December 6, 2026",
    publishAt: "2026-12-06T13:00:00Z",
    html: `
<p><strong>Short answer:</strong> Our free Design Your Home tool draws the Champion floor plan you choose from its sales sheet and repaints it as you pick siding, shingles, shutters and doors, offering only the options your series has. Send the design and the quote comes back for that exact home; then see a similar model on our lot in Auburn, Indiana.</p>
<p>Picking a siding colour from a swatch the size of a stamp is hard. That&rsquo;s why we built <a href="/design-your-home">Design Your Home</a>: choose a Champion floor plan, and the tool draws that home and repaints it as you choose siding, shingles, shutters, doors and more. Here is how to get the most out of it.</p>

<h2>It draws your actual floor plan</h2>
<p>The windows and doors in the drawing aren&rsquo;t generic. For almost every plan they are read off that model&rsquo;s own Champion sales sheet, so the front, rear and both ends show the openings where Champion puts them. The few plans without a sheet get a representative layout, and the caption says so.</p>

<h2>Only the choices your series offers</h2>
<p>The options change with the home. Pick an Aspire plan and you get Champion&rsquo;s Aspire exterior list: nine siding colours, two shingle choices, shutters or lineals, four front-door styles, a patio or atrium door, the Black Exterior package, gable accents, and the dormers and bump-outs available for that kind of home. Pick a Prime plan and you get Prime&rsquo;s own five siding and five shutter colours. Prime is a fixed package, so no upgrades appear. Switch homes and any choice the new plan doesn&rsquo;t offer drops away.</p>

<h2>Features drawn where they go</h2>
<p>Add a dormer and it appears on the roof over the front door. Add a bay and it appears on the end wall around a window. Add a patio door and it takes a free stretch of the rear wall. The drawing turns to the side that shows it, and the caption says where it was placed. The plant sets the real placement when the home is ordered, and the sizes on every sheet are nominal, so treat the picture as a guide.</p>

<h2>What it doesn&rsquo;t show</h2>
<ul>
  <li><strong>Prices.</strong> The tool has none. Your quote, line by line, is where the numbers are.</li>
  <li><strong>Site work.</strong> The foundation, steps, skirting and landscaping in the drawing are illustrations. On your land those are built by the contractors you hire.</li>
  <li><strong>Interiors.</strong> Cabinet, counter and flooring choices are listed in text, not drawn.</li>
</ul>

<h2>Turn the design into a quote</h2>
<p>When you like what you see, send it. The request carries your home, every exterior choice and which drawing you saw, so the quote we send back is for the home you designed. Then come to the Auburn lot to walk a similar model in person. Appointments are preferred so someone is free to show you around.</p>

<h2>FAQ</h2>
<h3>Does the drawing show exactly what will be built?</h3>
<p>It is an illustration drawn from Champion&rsquo;s sales sheet for that plan. The plant sets final placement and sizes at order, so confirm details on your quote and the spec sheet.</p>
<h3>Can I design a Prime home?</h3>
<p>Yes, in Prime&rsquo;s own colours. Prime has a fixed feature package, so the upgrade options shown for Aspire don&rsquo;t appear.</p>
<h3>Does it cost anything to use?</h3>
<p>No. Designing a home and asking for a quote are free, with no obligation.</p>
`,
  },
];

/** When this build was made; outside a Next build (tests, scripts) it is now. */
export function siteBuiltAt(): string {
  return process.env.SITE_BUILT_AT || new Date().toISOString();
}

export function isPublished(post: { publishAt?: string }, at: string = siteBuiltAt()): boolean {
  return !post.publishAt || Date.parse(post.publishAt) <= Date.parse(at);
}

/** The posts this build publishes. Everything that lists or serves posts reads this. */
export const localBlogPosts: LocalBlogPost[] = allLocalBlogPosts.filter((p) => isPublished(p));
