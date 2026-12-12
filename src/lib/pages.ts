// Central Page Registry — single source of truth for all site pages
// Used by: sitemap.ts, PageFooter (related pages, breadcrumbs), /llms.txt (src/app/llms.txt/route.ts)

import { OVERSTOCK_HOMES } from "./overstock-homes";
import { HOME_SIZES, isSingleWideSize, sizeLabel } from "./home-sizes";

export interface SitePage {
  url: string;
  title: string;
  /** Short label for the breadcrumb trail, when the full title is too long to
   *  read as a crumb. Google truncates breadcrumb labels and the visible trail
   *  wraps, so a blog post's 90-character headline makes a poor crumb. */
  shortTitle?: string;
  description: string;
  topics: string[];
  cluster: "core" | "locations" | "guides" | "products" | "blog";
  pillar?: string;
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
  /**
   * The day the page's own content last changed (YYYY-MM-DD), when we know
   * it. The sitemap publishes it as lastmod; leave it out rather than guess.
   */
  updated?: string;
}

export const sitePages: SitePage[] = [
  // Core Pages
  {
    url: "/",
    title: "Factory Direct Homes Center",
    description: "Factory-direct pricing on new Champion manufactured and modular homes from Auburn, IN.",
    topics: ["manufactured-homes", "champion-homes", "factory-direct"],
    cluster: "core",
    priority: 1,
    changeFrequency: "weekly",
  },
  {
    url: "/floor-plans",
    title: "Manufactured Home Floor Plans",
    description: "Browse every Champion floor plan we sell. Single wide, double wide, and modular homes with factory-direct pricing.",
    topics: ["floor-plans", "single-wide", "double-wide", "modular", "champion-homes"],
    cluster: "products",
    priority: 0.9,
    changeFrequency: "weekly",
  },
  {
    url: "/double-wide-homes",
    title: "Double Wide Homes for Sale in Indiana",
    shortTitle: "Double Wide Homes",
    description: "Every Champion double wide and multi-section HUD-code home we sell, with sizes, bedrooms and a line-item quote on any plan.",
    topics: ["floor-plans", "double-wide", "champion-homes"],
    cluster: "products",
    pillar: "/floor-plans",
    priority: 0.85,
    changeFrequency: "weekly",
  },
  {
    url: "/single-wide-homes",
    title: "Single Wide Homes for Sale in Indiana",
    shortTitle: "Single Wide Homes",
    description: "Every Champion single wide HUD-code home we sell, with sizes, bedrooms and a line-item quote on any plan.",
    topics: ["floor-plans", "single-wide", "champion-homes"],
    cluster: "products",
    pillar: "/floor-plans",
    priority: 0.85,
    changeFrequency: "weekly",
  },
  {
    url: "/home-sizes",
    title: "Mobile Home Sizes: Single & Double Wide Dimensions",
    shortTitle: "Home Sizes",
    description: "Every Champion single wide and double wide size we sell, with the number of floor plans and the square feet in each size.",
    topics: ["floor-plans", "home-sizes", "single-wide", "double-wide"],
    cluster: "products",
    pillar: "/floor-plans",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  // One page per common box size; the list and why are in src/lib/home-sizes.ts.
  ...HOME_SIZES.map((s) => ({
    url: `/home-sizes/${s.slug}`,
    title: `${s.slug} ${isSingleWideSize(s) ? "Single Wide" : "Double Wide"} Mobile Homes for Sale`,
    shortTitle: `${sizeLabel(s)} Homes`,
    description: `Every Champion ${sizeLabel(s)} ${isSingleWideSize(s) ? "single wide" : "double wide"} we sell, with square feet, bedrooms and floor plans for each.`,
    topics: ["floor-plans", "home-sizes", isSingleWideSize(s) ? "single-wide" : "double-wide"],
    cluster: "products" as const,
    pillar: "/home-sizes",
    priority: 0.7,
    changeFrequency: "weekly" as const,
  })),
  {
    url: "/homes-on-sale",
    title: "Homes On Sale",
    description: "Current sale and promotional homes at factory-direct pricing on select Champion manufactured and modular models.",
    topics: ["sale", "homes-on-sale", "manufactured-homes", "champion-homes"],
    cluster: "products",
    priority: 0.9,
    changeFrequency: "weekly",
  },
  // Registered only while an overstock home is listed; the page is noindex
  // and tests/indexing.test.ts exempts it when the list is empty.
  ...(OVERSTOCK_HOMES.length > 0
    ? [
        {
          url: "/homes-on-sale/clearance",
          title: "Clearance & Overstock Mobile Homes in Indiana",
          shortTitle: "Overstock",
          description:
            "Champion homes already on the line at the plant with their options included, delivered in Indiana, Ohio and Michigan.",
          topics: ["sale", "homes-on-sale", "overstock", "manufactured-homes", "champion-homes"],
          cluster: "products" as const,
          priority: 0.8,
          changeFrequency: "weekly" as const,
        },
      ]
    : []),
  {
    url: "/financing",
    title: "Manufactured Home Financing",
    description: "Chattel loans, land-home packages, and conventional financing for manufactured homes in Indiana, Ohio, and Michigan.",
    topics: ["financing", "chattel-loans", "first-time-buyers"],
    cluster: "core",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/about",
    title: "About Factory Direct Homes Center",
    description: "Family-owned Champion Homes dealer in Auburn, Indiana. Serving Indiana, Ohio & Michigan, just 30 miles from the Champion factory.",
    topics: ["about", "champion-homes", "factory-direct"],
    cluster: "core",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/champion-homes",
    title: "Champion Homes & Our Series",
    shortTitle: "Champion Homes",
    description: "Meet Champion Homes and the Aspire, Prime and Redman series we sell: how they are built, HUD vs. IRC code, quality and warranty.",
    topics: ["champion-homes", "series", "aspire", "prime", "redman"],
    cluster: "products",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/design-your-home",
    title: "Design Your Home",
    description: "Pick a Champion floor plan, see it full screen in your siding, shingle, shutter and door choices, and request a line-item quote.",
    topics: ["design", "options", "floor-plans", "quote"],
    cluster: "products",
    priority: 0.6,
    changeFrequency: "monthly",
    // full-screen view and the emailed/texted design copy
    updated: "2026-11-25",
  },
  {
    url: "/showroom",
    title: "Visit Our Showroom & Model Homes in Auburn, IN",
    shortTitle: "Showroom",
    description: "Walk through Champion model homes at our Auburn, IN showroom on State Road 8. Hours, directions and how to book a visit.",
    topics: ["showroom", "contact", "auburn", "model-homes", "visit"],
    cluster: "core",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/contact-us",
    title: "Contact Us",
    description: "Visit our Auburn showroom, call (260) 308-1457, or send a message.",
    topics: ["contact", "showroom"],
    cluster: "core",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/options",
    title: "Factory Options & Selections",
    description: "Champion's 2026 interior & exterior selections, option drawings (fireplaces, islands, cabinets, exteriors), and series brochures.",
    topics: ["options", "selections", "upgrades", "champion-homes"],
    cluster: "guides",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/faq",
    title: "Manufactured Home FAQs",
    shortTitle: "FAQs",
    description: "Answers to the questions buyers ask most about new Champion manufactured homes: cost, delivery, land, lenders and delivery day.",
    topics: ["faq", "buying", "financing", "delivery", "guides"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/resources",
    title: "Resources & Downloads",
    description: "Download 2026 Champion Homes floor plans, sales options, decor guide, and installation manuals.",
    topics: ["floor-plans", "resources", "downloads", "champion-homes"],
    cluster: "guides",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/privacy",
    title: "Privacy Policy",
    description: "Factory Direct Homes Center privacy policy.",
    topics: ["legal"],
    cluster: "core",
    priority: 0.3,
    changeFrequency: "yearly",
  },
  {
    url: "/terms",
    title: "Terms of Service",
    description: "Factory Direct Homes Center terms of service.",
    topics: ["legal"],
    cluster: "core",
    priority: 0.3,
    changeFrequency: "yearly",
  },

  // Location Pages
  {
    url: "/locations",
    title: "Locations We Serve",
    description: "Champion homes delivered throughout Indiana, Ohio, and Michigan.",
    topics: ["locations", "delivery", "service-area"],
    cluster: "locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/allen-county",
    title: "Manufactured Homes in Allen County, IN",
    description: "Champion manufactured and modular homes delivered across Allen County — Fort Wayne, New Haven, Huntertown and Leo-Cedarville — with factory-direct pricing.",
    topics: ["allen-county", "fort-wayne", "manufactured-homes", "delivery"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/series/prime",
    title: "Champion PRIME Series Floor Plans",
    description: "Champion's value single-wide series: 14' and 16' wide plans with modern kitchens at the lowest factory-direct price.",
    topics: ["prime", "single-wide", "champion-homes", "floor-plans"],
    cluster: "products",
    pillar: "/floor-plans",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  {
    url: "/series/aspire",
    title: "Champion Aspire (Dutch Aspire) Floor Plans",
    description: "Single and multi-section Aspire homes with upgraded kitchens, primary suites and optional drywall.",
    topics: ["aspire", "dutch-aspire", "champion-homes", "floor-plans"],
    cluster: "products",
    pillar: "/floor-plans",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  {
    // Carries the weight the retired /series/paramount entry used to, because
    // every Paramount URL now 301s here or to the Aspire page for the same
    // home (src/lib/retired-series.ts). The "paramount" topic stays so a page
    // written about the old range can still surface this one in Related
    // Resources — it is the answer to that query now.
    url: "/series/redman",
    title: "Champion Redman Series Homes — Expansive Sectionals, Built to Order",
    description: "Expansive Redman sectional homes with kitchen islands and luxury primary suites, ordered to spec from the Topeka plant. Champion calls the range \"Redman Paramount\", so this is where the Paramount plans live.",
    shortTitle: "Redman Series",
    topics: ["redman", "paramount", "double-wide", "multi-section", "champion-homes", "floor-plans"],
    cluster: "products",
    pillar: "/floor-plans",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  {
    url: "/series/dutch",
    title: "Champion Dutch Housing Homes",
    description: "Premium Dutch-branded homes with finished drywall, higher roof pitch and IRC modular options.",
    topics: ["dutch", "modular", "champion-homes"],
    cluster: "products",
    pillar: "/floor-plans",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/auburn",
    title: "Manufactured & Modular Homes in Auburn, IN",
    description: "Our Auburn, DeKalb County showroom at 1211 IN-8. Factory-direct Champion homes, 30 miles from the factory.",
    topics: ["locations", "auburn", "dekalb-county", "indiana", "showroom"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.95,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/huntertown",
    title: "Manufactured & Modular Homes in Huntertown, IN",
    description: "Champion homes delivered to Huntertown & northern Allen County. 18 miles from our Auburn showroom.",
    topics: ["locations", "huntertown", "allen-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/kendallville",
    title: "Manufactured & Modular Homes in Kendallville, IN",
    description: "Champion homes delivered to Kendallville & Noble County. 20 miles from our Auburn showroom, zoning-friendly rural placement.",
    topics: ["locations", "kendallville", "noble-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/angola",
    title: "Manufactured & Modular Homes in Angola, IN",
    description: "Champion homes delivered to Angola & Steuben County lake country. 25 miles up I-69 from our Auburn showroom.",
    topics: ["locations", "angola", "steuben-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/new-haven",
    title: "Manufactured & Modular Homes in New Haven, IN",
    description: "Champion homes delivered to New Haven & eastern Allen County. Factory-direct from our nearby Auburn showroom.",
    topics: ["locations", "new-haven", "allen-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/columbia-city",
    title: "Manufactured & Modular Homes in Columbia City, IN",
    description: "Champion homes delivered to Columbia City & Whitley County. Factory-direct from our Auburn showroom.",
    topics: ["locations", "columbia-city", "whitley-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/churubusco",
    title: "Manufactured & Modular Homes in Churubusco, IN",
    description: "Champion homes delivered to Churubusco. 22 miles from our Auburn showroom — one of our closest areas.",
    topics: ["locations", "churubusco", "whitley-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/ligonier",
    title: "Manufactured & Modular Homes in Ligonier, IN",
    description: "Champion homes delivered to Ligonier & western Noble County. Zoning-friendly rural placement, factory-direct pricing.",
    topics: ["locations", "ligonier", "noble-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/albion",
    title: "Manufactured & Modular Homes in Albion, IN",
    description: "Champion homes delivered to Albion & central Noble County near Chain O'Lakes. Factory-direct from our Auburn showroom.",
    topics: ["locations", "albion", "noble-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/fort-wayne",
    title: "Manufactured Homes Fort Wayne IN",
    description: "Champion homes delivered to Fort Wayne. 30 miles from our Auburn showroom. Serving Allen County.",
    topics: ["locations", "fort-wayne", "allen-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/indianapolis",
    title: "Manufactured Homes Indianapolis IN",
    description: "Champion homes delivered to Indianapolis. Serving central Indiana from our Auburn showroom.",
    topics: ["locations", "indianapolis", "marion-county", "indiana"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/ohio",
    title: "Manufactured Homes Delivered to Northwest Ohio",
    shortTitle: "Ohio",
    description: "Champion homes delivered to northwest Ohio counties within about 100 miles of Auburn, with who licenses Ohio installers and who inspects.",
    topics: ["locations", "ohio", "toledo", "lucas-county", "installation"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
    updated: "2026-12-12",
  },
  {
    url: "/locations/michigan",
    title: "Manufactured Homes Delivered to Southern Michigan",
    shortTitle: "Michigan",
    description: "Champion homes delivered to southern Michigan counties within about 100 miles of Auburn, with who licenses the installer and who issues permits.",
    topics: ["locations", "michigan", "kalamazoo", "installation"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
    updated: "2026-12-12",
  },
  {
    url: "/locations/toledo",
    title: "Manufactured Homes Toledo OH",
    description: "Champion homes delivered to Toledo, Ohio. 75 miles from Auburn. Serving Lucas County.",
    topics: ["locations", "toledo", "lucas-county", "ohio"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/kalamazoo",
    title: "Manufactured Homes Kalamazoo MI",
    description: "Champion homes delivered to Kalamazoo, Michigan. Serving Kalamazoo and Calhoun counties.",
    topics: ["locations", "kalamazoo", "michigan"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/rural-indiana",
    title: "Manufactured Homes Rural Indiana",
    description: "Champion homes for rural Indiana. Noble, DeKalb, Whitley, Steuben counties. Zoning-friendly.",
    topics: ["locations", "rural", "noble-county", "dekalb-county", "indiana", "zoning"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/noble-county",
    title: "Manufactured Homes Noble County IN",
    description: "Champion homes delivered to Noble County. Serving Kendallville, Ligonier, Albion.",
    topics: ["locations", "noble-county", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/dekalb-county",
    title: "Manufactured Homes DeKalb County IN",
    description: "Champion homes in DeKalb County. Auburn's local dealer serving Butler, Garrett, Waterloo.",
    topics: ["locations", "dekalb-county", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/whitley-county",
    title: "Manufactured Homes Whitley County IN",
    description: "Champion homes delivered to Whitley County. Serving Columbia City, South Whitley, Churubusco.",
    topics: ["locations", "whitley-county", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/steuben-county",
    title: "Manufactured Homes Steuben County IN",
    description: "Champion homes delivered to Steuben County. Serving Angola, Fremont, Ashley.",
    topics: ["locations", "steuben-county", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/lagrange-county",
    title: "Manufactured Homes LaGrange County IN",
    description: "Champion homes delivered to LaGrange County. Serving LaGrange, Shipshewana, Howe.",
    topics: ["locations", "lagrange-county", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/wells-county",
    title: "Manufactured Homes Wells County IN",
    description: "Champion homes delivered to Wells County. Serving Bluffton, Ossian, Markle.",
    topics: ["locations", "wells-county", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/adams-county",
    title: "Manufactured Homes Adams County IN",
    description: "Champion homes delivered to Adams County. Serving Decatur, Berne, Geneva.",
    topics: ["locations", "adams-county", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/kosciusko-county",
    title: "Manufactured Homes Kosciusko County IN",
    description: "Champion homes delivered to Kosciusko County. Serving Warsaw, Winona Lake, Syracuse.",
    topics: ["locations", "kosciusko-county", "warsaw", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/huntington-county",
    title: "Manufactured Homes Huntington County IN",
    description: "Champion homes delivered to Huntington County. Serving Huntington, Roanoke, Andrews.",
    topics: ["locations", "huntington-county", "huntington", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/elkhart-county",
    title: "Manufactured Homes Elkhart County IN",
    description: "Champion homes delivered to Elkhart County. Serving Goshen, Elkhart, Nappanee.",
    topics: ["locations", "elkhart-county", "goshen", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/wabash-county",
    title: "Manufactured Homes Wabash County IN",
    description: "Champion homes delivered to Wabash County. Serving Wabash, North Manchester, Lagro.",
    topics: ["locations", "wabash-county", "wabash", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/jay-county",
    title: "Manufactured Homes Jay County IN",
    description: "Champion homes delivered to Jay County. Serving Portland, Dunkirk, Redkey.",
    topics: ["locations", "jay-county", "portland", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/grant-county",
    title: "Manufactured Homes Grant County IN",
    description: "Champion homes delivered to Grant County. Serving Marion, Gas City, Upland.",
    topics: ["locations", "grant-county", "marion", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/blackford-county",
    title: "Manufactured Homes Blackford County IN",
    description: "Champion homes delivered to Blackford County. Serving Hartford City, Montpelier.",
    topics: ["locations", "blackford-county", "hartford-city", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/miami-county",
    title: "Manufactured Homes Miami County IN",
    description: "Champion homes delivered to Miami County. Serving Peru, Bunker Hill, Converse.",
    topics: ["locations", "miami-county", "peru", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/marshall-county",
    title: "Manufactured Homes Marshall County IN",
    description: "Champion homes delivered to Marshall County. Serving Plymouth, Bremen, Culver.",
    topics: ["locations", "marshall-county", "plymouth", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/fulton-county",
    title: "Manufactured Homes Fulton County IN",
    description: "Champion homes delivered to Fulton County. Serving Rochester, Akron, Kewanna.",
    topics: ["locations", "fulton-county", "rochester", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/howard-county",
    title: "Manufactured Homes Howard County IN",
    description: "Champion homes delivered to Howard County. Serving Kokomo, Greentown, Russiaville.",
    topics: ["locations", "howard-county", "kokomo", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/cass-county",
    title: "Manufactured Homes Cass County IN",
    description: "Champion homes delivered to Cass County. Serving Logansport, Galveston, Walton.",
    topics: ["locations", "cass-county", "logansport", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/st-joseph-county",
    title: "Manufactured Homes St. Joseph County IN",
    description: "Champion homes delivered to St. Joseph County. Serving South Bend, Mishawaka, Walkerton.",
    topics: ["locations", "st-joseph-county", "south-bend", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/delaware-county",
    title: "Manufactured Homes Delaware County IN",
    description: "Champion homes delivered to Delaware County. Serving Muncie, Yorktown, Albany.",
    topics: ["locations", "delaware-county", "muncie", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/randolph-county",
    title: "Manufactured Homes Randolph County IN",
    description: "Champion homes delivered to Randolph County. Serving Winchester, Union City, Farmland.",
    topics: ["locations", "randolph-county", "winchester", "indiana", "rural"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/garrett",
    title: "Manufactured Homes Garrett IN",
    description: "Champion homes delivered to Garrett, Indiana.",
    topics: ["locations", "garrett", "indiana", "hyperlocal"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/waterloo",
    title: "Manufactured Homes Waterloo IN",
    description: "Champion homes delivered to Waterloo, Indiana.",
    topics: ["locations", "waterloo", "indiana", "hyperlocal"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    url: "/locations/butler",
    title: "Manufactured Homes Butler IN",
    description: "Champion homes delivered to Butler, Indiana.",
    topics: ["locations", "butler", "indiana", "hyperlocal"],
    cluster: "locations",
    pillar: "/locations",
    priority: 0.6,
    changeFrequency: "monthly",
  },

  // Guide Pages
  {
    url: "/guides",
    title: "Guides & Resources",
    description: "Educational guides for manufactured home buyers. Financing, pricing, buying process, and more.",
    topics: ["guides", "education", "first-time-buyers"],
    cluster: "guides",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/buyers-guide",
    title: "Complete Manufactured Home Buyer's Guide",
    description: "Everything you need to know about buying a manufactured home. Types, financing, costs, timeline.",
    topics: ["guides", "buying-process", "first-time-buyers", "financing", "manufactured-homes"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/financing",
    title: "Financing Options for Manufactured Homes",
    description: "Chattel, land-home, and conventional loans explained for manufactured homes.",
    topics: ["guides", "financing", "chattel-loans"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/pricing",
    title: "How Our Pricing Works",
    description: "Line-item pricing explained. See exactly what you pay for — home, delivery, setup, site work.",
    topics: ["guides", "pricing", "transparency", "factory-direct"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/site-work",
    title: "Site Work & Preparation Guide",
    description: "Preparing your land for a manufactured home. Foundations, utilities, permits, and costs.",
    topics: ["guides", "site-work", "foundations", "permits", "land-preparation"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/zoning",
    title: "Zoning Laws for Manufactured Homes",
    description: "Zoning regulations for Indiana, Ohio, and Michigan. Placement, permits, and restrictions.",
    topics: ["guides", "zoning", "permits", "indiana", "ohio", "michigan"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/manufactured-vs-modular",
    title: "Manufactured vs. Modular vs. Mobile Homes",
    description: "The difference between manufactured, modular, and mobile homes — building codes, foundations, financing, and appreciation.",
    topics: ["guides", "manufactured", "modular", "mobile-home", "comparison"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.75,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/single-wide-vs-double-wide",
    title: "Single Wide vs. Double Wide",
    description: "Single wide vs. double wide manufactured homes compared — size, layout, price, land needs, and best uses.",
    topics: ["guides", "single-wide", "double-wide", "comparison"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.75,
    changeFrequency: "monthly",
  },
  {
    url: "/guides/delivery-and-setup",
    title: "Manufactured Home Delivery & Setup",
    description: "How manufactured and modular home delivery and setup works, from order to move-in in 8–12 weeks.",
    topics: ["guides", "delivery", "setup", "installation", "process"],
    cluster: "guides",
    pillar: "/guides",
    priority: 0.75,
    changeFrequency: "monthly",
  },
  // Blog Hub
  {
    url: "/blog",
    title: "The Manufactured Home Blog",
    description: "Expert guides, buyer tips, financing advice, and industry news for manufactured and modular home buyers.",
    topics: ["manufactured-homes", "first-time-buyers", "financing", "buying-process"],
    cluster: "blog",
    priority: 0.8,
    changeFrequency: "weekly",
  },
];

// Register blog posts into the page registry dynamically.
//
// THE REGISTRY IS BUILT FROM `local-posts.ts`, because that is the only thing
// `/blog/[slug]` can actually serve. Sourcing it from anywhere else has now
// gone wrong in both directions:
//
//   • Before 2026-09-14 it was built from `blog.ts`, the older editorial
//     calendar, which marks twelve posts "published" that no route serves.
//     All twelve were advertised as "Related Resources" cards across the site
//     and listed in sitemap.xml while answering 404 in production.
//   • The fix for that intersected the two lists — and the intersection is
//     EMPTY. `blog.ts` and `local-posts.ts` describe two disjoint sets of
//     posts, so from that day until 2026-09-20 not one of the thirty live
//     posts was in the registry. Nothing linked to them through PageFooter
//     (getRelatedPages returns [] for a URL it cannot find, so blog posts
//     showed no Related Resources section at all and no other page could ever
//     surface one), and their breadcrumbs fell back to title-casing the slug
//     — "Champion Vs Clayton Homes" instead of "Champion vs. Clayton Homes".
//     The sitemap was unaffected; it reads getApiBlogPosts() directly.
//
// Deriving the registry from the route's own source makes "advertised" and
// "renders" the same set by construction, which is what the guard in
// tests/internal-links.test.ts was really asking for. `blog.ts` is still read,
// but only to borrow its curated `topics` for the posts it happens to know.
import { getPublishedPosts } from "./blog";
import { localBlogPosts } from "./local-posts";

/** Curated topic tags from the editorial calendar, by slug. */
const curatedTopics = new Map(getPublishedPosts().map((post) => [post.slug, post.topics]));

/**
 * Topic tags for a post, used only to rank "Related Resources".
 *
 * A curated list from `blog.ts` wins. Otherwise the tags are derived from the
 * slug against the same controlled vocabulary the rest of the registry uses.
 * This is a ranking heuristic, not metadata anyone publishes — a post that
 * deserves better tags should get a curated entry rather than a cleverer
 * regex here.
 */
function topicsForPost(slug: string): string[] {
  const curated = curatedTopics.get(slug);
  if (curated?.length) return curated;

  const topics = new Set<string>(["manufactured-homes"]);
  if (/financ|loan|credit|mortgage/.test(slug)) topics.add("financing");
  if (/cost|pricing|price|quote/.test(slug)) topics.add("pricing");
  if (/modular/.test(slug)) topics.add("modular");
  if (/champion|clayton/.test(slug)) topics.add("champion-homes");
  if (/zoning|permit/.test(slug)) topics.add("zoning");
  if (/site-work|septic|well|foundation/.test(slug)) topics.add("site-work");
  if (/buyer|first-time|how-to|guide/.test(slug)) topics.add("first-time-buyers");
  return [...topics];
}

function buildAllPages(): SitePage[] {
  const blogPages: SitePage[] = localBlogPosts.map((post) => ({
    url: `/blog/${post.slug}`,
    title: post.title,
    // Post headlines are written as "Subject: promise" — the subject alone is
    // the crumb. "Champion vs. Clayton Homes: How to Choose in 2026" becomes
    // "Champion vs. Clayton Homes".
    shortTitle: post.title.split(/\s[:—–]\s|:\s/)[0].trim() || post.title,
    description: post.excerpt,
    topics: topicsForPost(post.slug),
    cluster: "blog" as const,
    pillar: "/blog",
    priority: 0.7,
    changeFrequency: "monthly" as const,
  }));
  return [...sitePages, ...blogPages];
}

// Get all pages including blog posts (for sitemap generation)
export function getAllPages(): SitePage[] {
  return buildAllPages();
}

// Get related pages by topic overlap, excluding the current page
export { canonicalPathname } from "./canonical-pathname";

export function getRelatedPages(currentUrl: string, count = 4): SitePage[] {
  const allPages = buildAllPages();
  const current = allPages.find((p) => p.url === currentUrl);
  if (!current) return [];

  return allPages
    .filter((p) => p.url !== currentUrl && p.url !== "/")
    .map((page) => {
      const sharedTopics = page.topics.filter((t) => current.topics.includes(t));
      const clusterBonus = page.cluster === current.cluster ? 2 : 0;
      return { page, score: sharedTopics.length + clusterBonus };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ page }) => page);
}

// Get breadcrumbs from URL hierarchy
export function getBreadcrumbs(currentUrl: string): Array<{ name: string; url: string }> {
  const allPages = buildAllPages();
  const crumbs: Array<{ name: string; url: string }> = [{ name: "Home", url: "/" }];

  if (currentUrl === "/") return crumbs;

  const segments = currentUrl.split("/").filter(Boolean);
  let path = "";

  for (const [i, segment] of segments.entries()) {
    path += `/${segment}`;
    const page = allPages.find((p) => p.url === path);
    // An intermediate segment with no page of its own ("/series" under
    // /series/prime, "/homes-on-sale/details" under a sale home) is a 301,
    // not a page: a crumb for it links a redirect and the BreadcrumbList
    // names a URL that does not exist. Skip it; the last segment always
    // stands for the current page.
    if (!page && i < segments.length - 1) continue;
    crumbs.push({
      // A registered page names itself; only an unregistered segment falls
      // back to title-casing the slug (which produced "Champion Vs Clayton
      // Homes" for every blog post while none of them were registered).
      name:
        page?.shortTitle ||
        page?.title ||
        segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      url: path,
    });
  }

  return crumbs;
}

// Get the pillar page for a given URL
export function getPillarPage(currentUrl: string): SitePage | undefined {
  const allPages = buildAllPages();
  const current = allPages.find((p) => p.url === currentUrl);
  if (!current?.pillar) return undefined;
  return allPages.find((p) => p.url === current.pillar);
}

// Get all pages in a cluster
export function getClusterPages(cluster: SitePage["cluster"]): SitePage[] {
  return buildAllPages().filter((p) => p.cluster === cluster);
}
