import Link from "next/link";
import Image from "next/image";
import { FAQSection } from "@/components/FAQSection";
import { StructuredData, structuredData, generateMetadata as genMeta } from "@/lib/seo";
import {
  FadeIn,
  StaggerContainer,
  AnimatedCounter,
} from "@/components/VisualEffects";
import { generateAltText } from "@/lib/images";
import { H2, H3, H4 } from "@/components/Heading";
import { NoRecommendationNotice } from "@/components/NoRecommendationNotice";
import { businessAreaRef } from "@/lib/business";

// ============================================
// FORT WAYNE LOCATION PAGE - MAXIMUM SEO/AEO
// ============================================
// LocalBusiness + Service schema
// Hyperlocal content
// AEO with 40-60 word answers
// FAQ schema
// ============================================

export const metadata = genMeta({
  title: "Mobile & Manufactured Homes for Sale near Fort Wayne, IN",
  description: "Champion mobile, manufactured and modular homes for Fort Wayne buyers: walk the models on our Auburn lot, 30 miles away, and get a line-item quote.",
  keywords: [
    "manufactured homes fort wayne",
    "modular homes fort wayne indiana",
    "mobile homes fort wayne",
    "champion homes fort wayne",
    "factory direct homes fort wayne",
    "allen county manufactured homes"
  ],
  url: "/locations/fort-wayne",
  type: "article",
});

// AEO Content - 40-60 word answers with hyperlocal context
const aeoContent = [
  {
    question: "Where can I buy a manufactured home near Fort Wayne, Indiana?",
    directAnswer: "Factory Direct Homes Center, an authorized Champion Homes dealer at 1211 IN-8 in Auburn, sells Champion mobile, manufactured and modular homes and delivers them to Fort Wayne and Allen County.",
    supportingDetails: [
      "Our lot, 30 miles from Fort Wayne just off I-69, has walk-through Champion model homes; book a time so someone is free to show you around.",
      "Every home is built to order and quoted line by line: the home, each option and delivery."
    ],
    wordCount: 52
  },
  {
    question: "How is delivery to Fort Wayne priced?",
    directAnswer: "Freight is quoted per route, as its own line on your quote, so you see exactly what delivery to your Fort Wayne-area site costs before you order.",
    supportingDetails: [
      "Delivery covers moving the home to your site; the foundation, set-up and utility hook-ups are done by the licensed contractors you hire.",
      "Our pricing guide explains each line of a quote."
    ],
    wordCount: 50
  },
  {
    question: "Are manufactured homes allowed in Fort Wayne and Allen County?",
    directAnswer: "It depends on the zoning of your parcel. Ask the Allen County Department of Planning Services, the joint Fort Wayne–Allen County planning office, which rules apply before you buy land or order a home.",
    supportingDetails: [
      "New Haven runs its own planning department and issues its own location permits.",
      "Many subdivisions also record covenants that limit home type, so read the plat as well."
    ],
    wordCount: 54
  },
  {
    question: "Is Factory Direct Homes Center a Champion dealer?",
    directAnswer: "Yes. We are an authorized, owner-operated Champion Homes dealer in Auburn, Indiana, open since November 2024, selling Champion's Aspire, Prime and Redman series.",
    supportingDetails: [
      "You choose your own lender and contractors; we hand you lists of ones past customers have used and recommend none of them.",
      "Champion is the only builder we sell."
    ],
    wordCount: 48
  },
  {
    question: "How long does it take to get a manufactured home in Fort Wayne?",
    directAnswer: "From order to move-in typically takes 8 to 12 weeks.",
    supportingDetails: [
      "Aspire and Redman homes are built at Champion's Topeka, Indiana plant, 30 miles from our lot; Prime homes at Champion's Decatur, Indiana plant.",
      "Your site work runs alongside the build, so the home ships to a finished foundation."
    ],
    wordCount: 46
  }
];

// FAQs with hyperlocal focus
const locationFAQs = [
  {
    question: "Does Factory Direct Homes Center deliver to Fort Wayne city limits?",
    answer: "Yes, we deliver throughout Fort Wayne and the surrounding areas. Zoning decides where a manufactured home may go, so before you buy land, ask the Allen County Department of Planning Services, the joint Fort Wayne–Allen County planning office, which rules apply to your parcel."
  },
  {
    question: "What areas near Fort Wayne do you serve?",
    answer: "We serve all of Allen County including Fort Wayne, New Haven, Huntertown, Leo-Cedarville, Grabill, and Monroeville. We also deliver to adjacent counties including Whitley (Columbia City), Noble (Kendallville), DeKalb (Auburn), and Huntington."
  },
  {
    question: "Can I put a manufactured home on my land in Allen County?",
    answer: "It depends on your parcel's zoning, any recorded covenants, and how the lot gets sewer or septic and water. The Allen County Department of Planning Services answers zoning for unincorporated Allen County and towns such as Huntertown; New Haven has its own planning department. You or your contractor confirm the rules and pull the permits; we can tell you which office to call."
  },
  {
    question: "How does Fort Wayne's climate affect manufactured homes?",
    answer: "Check the home's data plate and heating certificate. Under HUD's construction standards a manufactured home may not be installed in a thermal zone colder than the one it was built for, so the zone map on the certificate must cover Allen County. Compare the wall, floor and ceiling insulation on the spec sheet too."
  },
  {
    question: "Are there manufactured home communities near Fort Wayne?",
    answer: "Yes, several manufactured home communities exist in and around Fort Wayne. These range from age-restricted 55+ communities to family-friendly parks. We can deliver a home to a leased lot in a community that accepts it; ask the community for its rules on home size, age and set-up first. A home on a leased lot is usually financed with a home-only (chattel) loan from the lender you choose."
  },
  {
    question: "What financing options are available for Fort Wayne buyers?",
    answer: "Fort Wayne buyers use the same routes as everyone else — chattel loans, land-home packages and conventional financing for modular homes. We are not a lender and do not arrange financing; you choose your own. Our list includes local credit unions and national lenders. Our line-item quotes list the home, each option and delivery separately."
  },
  {
    question: "Do you offer site work and foundation services in Fort Wayne?",
    answer: "No — and that's by design. You hire your own licensed contractors for land clearing, foundation installation, utility connections, and driveway preparation, which is how most buyers save money. We'll share a list of licensed and insured local contractors past customers have used, and our line-item pricing on the home and delivery means you know exactly what you're paying for."
  },
  {
    question: "How do I get started buying a manufactured home in Fort Wayne?",
    answer: "Start by browsing our floor plans online or visiting our Auburn lot, 30 miles from Fort Wayne. Get pre-qualified for financing so you know your budget. We'll help you choose a home, and you or your contractor verify zoning for your property and handle the permitting. From order to move-in typically takes 8-12 weeks."
  }
];

// Hyperlocal landmarks
const localLandmarks = [
 "Parkview Field",
  "Foellinger-Freimann Botanical Conservatory",
  "Fort Wayne Children's Zoo",
  "Allen County War Memorial Coliseum",
  "Science Central",
  "Headwaters Park",
  "Lakeside Park & Rose Garden",
  "Aboite Township",
  "Southwest Allen County",
  "New Haven"
];

// Nearby cities
// Distances are from our Auburn showroom, from the vetted table in ../page.tsx.
const nearbyCities = [
  { name: "Huntertown", href: "/locations/huntertown", distance: "18 miles from our showroom" },
  { name: "New Haven", href: "/locations/new-haven", distance: "28 miles from our showroom" },
  { name: "Columbia City", href: "/locations/columbia-city", distance: "30 miles from our showroom" },
  { name: "Kendallville", href: "/locations/kendallville", distance: "20 miles from our showroom" },
  { name: "Auburn", href: "/locations/auburn", distance: "Our showroom" }
];

// Counties served
const countiesServed = [
  "Allen",
  "Whitley",
  "Noble",
  "DeKalb",
  "Huntington",
  "Wells",
  "Adams"
];

// Breadcrumbs
const breadcrumbs = [
  { name: "Home", url: "/" },
  { name: "Locations", url: "/locations" },
  { name: "Fort Wayne", url: "/locations/fort-wayne" }
];

// Related pages
const relatedPages = [
  {
    title: "Floor Plans",
    url: "/floor-plans",
    description: "Browse homes available for delivery to Fort Wayne"
  },
  {
    title: "Financing Options",
    url: "/financing",
    description: "Learn about loans for Fort Wayne buyers"
  },
  {
    title: "Our Showroom",
    url: "/showroom",
    description: "Walk the model homes in Auburn, 30 miles away"
  }
];

export default function FortWaynePage() {
  
  return (
    <>
      {/* ============================================
          MAXIMUM STRUCTURED DATA
          ============================================ */}
      
      {/* 1. LocalBusiness with Fort Wayne focus */}
      <StructuredData data={businessAreaRef({
        areaServed: {
          "@type": "City",
          name: "Fort Wayne",
          containedInPlace: {
            "@type": "State",
            name: "Indiana"
          }
        },
        serviceArea: {
          "@type": "GeoCircle",
          geoMidpoint: {
            "@type": "GeoCoordinates",
            latitude: 41.0793,
            longitude: -85.1394
          },
          geoRadius: "50 miles"
        }
      })} />
      
      {/* WebSite schema comes from the root layout */}
      
      {/* 4. Article */}
      <StructuredData data={structuredData.webPage({
        url: "/locations/fort-wayne",
        name: "Mobile & Manufactured Homes for Sale near Fort Wayne, IN",
        description: "Champion mobile, manufactured and modular homes for Fort Wayne buyers, from our Auburn lot 30 miles away.",
        image: "/images/homepage/double-wide-exterior.webp",
      })} />
      
      {/* 5. Service for Fort Wayne area */}
      <StructuredData data={structuredData.service({
        name: "Manufactured Home Delivery Fort Wayne",
        description: "Factory-direct manufactured and modular home sales with delivery to Fort Wayne and Allen County, Indiana.",
        provider: "Factory Direct Homes Center",
        areaServed: "Fort Wayne, Indiana"
      })} />
      
      {/* 6. FAQPage */}
      <StructuredData data={structuredData.faqPage(locationFAQs)} />
      
      {/* 7. ImageObject */}
      <StructuredData data={structuredData.imageObject({
        url: "/images/homepage/double-wide-exterior.webp",
        name: "Manufactured Homes Delivered to Fort Wayne Indiana",
        description: "Champion manufactured homes delivered to Fort Wayne, Allen County, Indiana from Factory Direct Homes Center",
        width: 1200,
        height: 630
      })} />

      {/* ============================================
          BREADCRUMB NAVIGATION
          ============================================ */}
      <nav aria-label="Breadcrumb" className="bg-[var(--color-cream-dark)] py-4">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <ol className="flex items-center gap-2 text-sm text-[var(--color-gray)]">
            {breadcrumbs.map((crumb, idx) => (
              <li key={idx} className="flex items-center gap-2">
                {idx > 0 && <span>/</span>}
                <Link 
                  href={crumb.url}
                  className={idx === breadcrumbs.length - 1 ? "font-semibold text-[var(--color-charcoal)]" : "hover:text-[var(--color-teal)]"}
                >
                  {crumb.name}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      {/* ============================================
          HERO SECTION
          ============================================ */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 bg-[var(--color-charcoal)] grain-overlay text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/homepage/double-wide-exterior.webp"
            alt={generateAltText("location", { name: "Manufactured Homes Fort Wayne Indiana", location: "Fort Wayne, IN" })}
            fill
            className="object-cover opacity-30"
            sizes="100vw"
            preload
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-charcoal)]/80 via-[var(--color-charcoal)]/60 to-[var(--color-charcoal)]/90" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <FadeIn direction="up">
            <div className="max-w-3xl">
              <div className="flex items-center gap-4 mb-6">
                <div className="decorative-line" />
                <span className="text-xs font-bold tracking-[0.3em] uppercase text-[var(--color-teal-light)]">
                  Allen County, Indiana
                </span>
              </div>
              
              <h1 className="font-serif text-5xl lg:text-6xl xl:text-7xl font-light tracking-tight mb-6">
                Manufactured Homes{" "}
                <span className="italic text-[var(--color-teal-light)]">
                  Fort Wayne
                </span>
              </h1>
              
              <p className="text-lg text-white/60 leading-relaxed max-w-xl">
                Champion manufactured & modular homes delivered to Fort Wayne 
                and Allen County. Just 30 miles from our Auburn showroom. 
                Walk-through model homes and line-item quotes.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ============================================
          DELIVERY INFO BAR
          ============================================ */}
      <section className="py-8 bg-[var(--color-teal)] text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <StaggerContainer staggerDelay={150} className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <FadeIn direction="up" delay={0}>
              <div className="font-serif text-3xl font-bold">
                <AnimatedCounter end={30} suffix=" mi" />
              </div>
              <div className="text-sm text-white/90">From Our Showroom</div>
            </FadeIn>
            <FadeIn direction="up" delay={150}>
              <div className="font-serif text-3xl font-bold">Line-Item</div>
              <div className="text-sm text-white/90">Quotes on Every Home</div>
            </FadeIn>
            <FadeIn direction="up" delay={300}>
              <div className="font-serif text-3xl font-bold">
                <AnimatedCounter end={8} suffix="-12" />
              </div>
              <div className="text-sm text-white/90">Weeks, Order to Move-in</div>
            </FadeIn>
            <FadeIn direction="up" delay={450}>
              <div className="font-serif text-3xl font-bold">
                <AnimatedCounter end={7} />
              </div>
              <div className="text-sm text-white/90">Counties Served</div>
            </FadeIn>
          </StaggerContainer>
        </div>
      </section>

      {/* ============================================
          AEO CONTENT SECTION
          ============================================ */}
      <section className="py-16 bg-white border-b border-[var(--color-charcoal)]/5">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <FadeIn direction="up">
            <div className="text-center mb-10">
              <H2 className="font-serif text-3xl font-light mb-4">
                Manufactured Homes in Fort Wayne
              </H2>
              <p className="text-[var(--color-gray)]">
                Everything you need to know about buying a manufactured home in the Fort Wayne area
              </p>
            </div>
          </FadeIn>
          
          <div className="space-y-6">
            {aeoContent.map((section, idx) => (
              <FadeIn key={idx} direction="up" delay={idx * 100}>
                <div className="bg-[var(--color-cream-dark)] rounded-lg p-6 border-l-4 border-[var(--color-teal)]">
                  <H3 className="font-semibold text-lg mb-3">{section.question}</H3>
                  <p className="text-[var(--color-gray)] leading-relaxed">
                    <strong className="text-[var(--color-charcoal)]">{section.directAnswer}</strong>{" "}
                    {section.supportingDetails.join(" ")}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          HYPERLOCAL CONTENT
          ============================================ */}
      <section className="py-24 lg:py-32 bg-[var(--color-cream-dark)]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Local Info */}
            <FadeIn direction="up">
              <div>
                <div className="decorative-line mb-6" />
                <H2 className="font-serif text-4xl lg:text-5xl font-light tracking-tight mb-8">
                  Serving <span className="italic text-[var(--color-teal)]">Fort Wayne</span><br />
                  & Allen County
                </H2>
                
                <p className="text-[var(--color-gray)] leading-relaxed mb-8">
                  Fort Wayne is Indiana’s second-largest city, with about 264,000
                  residents at the 2020 census. From the vibrant downtown 
                  near Parkview Field to the growing suburbs of Aboite and Southwest Allen, 
                  we deliver Champion homes throughout the region.
                </p>

                {/* Landmarks */}
                <div className="mb-8">
                  <H3 className="font-semibold mb-4">Near Fort Wayne Landmarks:</H3>
                  <div className="flex flex-wrap gap-2">
                    {localLandmarks.map((landmark) => (
                      <span 
                        key={landmark}
                        className="text-xs bg-white px-3 py-1.5 rounded-full border border-[var(--color-charcoal)]/10"
                      >
                        {landmark}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Counties */}
                <div>
                  <H3 className="font-semibold mb-4">Counties We Serve:</H3>
                  <div className="flex flex-wrap gap-2">
                    {countiesServed.map((county) => (
                      <span 
                        key={county}
                        className="text-xs bg-[var(--color-teal)]/10 text-[var(--color-teal)] px-3 py-1.5 rounded-full font-medium"
                      >
                        {county} County
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* Nearby Cities */}
            <FadeIn direction="up" delay={200}>
              <div className="bg-white rounded-2xl p-8 shadow-sm">
                <H3 className="font-serif text-2xl font-semibold mb-6">Nearby Cities</H3>
                <div className="space-y-4">
                  {nearbyCities.map((city) => (
                    <div key={city.name} className="flex justify-between items-center py-3 border-b border-[var(--color-charcoal)]/5 last:border-0">
                      <Link href={city.href} className="font-medium text-[var(--color-teal)] underline underline-offset-4">{city.name}</Link>
                      <span className="text-sm text-[var(--color-gray)]">{city.distance}</span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 p-4 bg-[var(--color-cream-dark)] rounded-lg">
                  <p className="text-sm text-[var(--color-gray)]">
                    <strong>Close by:</strong> our Auburn lot is 30 miles from Fort Wayne,
                    just off I-69, with walk-through Champion model homes.
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ============================================
          ZONING INFO
          ============================================ */}
      <section className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <FadeIn direction="up">
            <div className="text-center mb-16">
              <div className="decorative-line mx-auto mb-6" />
              <H2 className="font-serif text-4xl lg:text-5xl font-light tracking-tight">
                Zoning in <span className="italic text-[var(--color-teal)]">Allen County</span>
              </H2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FadeIn direction="up" delay={0}>
              <div className="bg-[var(--color-lime)]/10 rounded-xl p-8">
                <H3 className="font-serif text-xl font-semibold mb-4 text-[var(--color-lime-dark)]">Zoning-Friendly Areas</H3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-lime)] mt-1">✓</span>
                    <span>Aboite Township - Agricultural/residential zoning</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-lime)] mt-1">✓</span>
                    <span>Perry Township - Rural residential</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-lime)] mt-1">✓</span>
                    <span>Washington Township - Large lot requirements</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-lime)] mt-1">✓</span>
                    <span>Wayne Township - Mixed zoning</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-lime)] mt-1">✓</span>
                    <span>Scipio Township - Rural areas</span>
                  </li>
                </ul>
              </div>
            </FadeIn>
            <FadeIn direction="up" delay={150}>
              <div className="bg-[var(--color-orange)]/10 rounded-xl p-8">
                <H3 className="font-serif text-xl font-semibold mb-4 text-[var(--color-orange-text)]">Considerations</H3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-orange-text)] mt-1">•</span>
                    <span>Fort Wayne city limits have restrictions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-orange-text)] mt-1">•</span>
                    <span>Minimum lot sizes vary by township</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-orange-text)] mt-1">•</span>
                    <span>Setback requirements apply</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-orange-text)] mt-1">•</span>
                    <span>Building permits required</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[var(--color-orange-text)] mt-1">•</span>
                    <span>We point you to the right zoning office</span>
                  </li>
                </ul>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ============================================
          FAQ SECTION
          ============================================ */}
      <FAQSection
        title="Fort Wayne Area FAQs"
        subtitle="Common questions about manufactured homes in Fort Wayne and Allen County"
        faqs={locationFAQs}
        showSchema={false}
      />

      {/* ============================================
          RELATED PAGES
          ============================================ */}
      <section className="py-16 bg-[var(--color-cream-dark)]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <H3 className="font-serif text-xl font-semibold mb-6">Continue Exploring</H3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPages.map((page) => (
              <Link 
                key={page.url}
                href={page.url}
                className="bg-white rounded-xl p-6 border border-[var(--color-charcoal)]/5 hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <H4 className="font-semibold text-[var(--color-teal)] mb-2">{page.title}</H4>
                <p className="text-sm text-[var(--color-gray)]">{page.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          CTA SECTION
          ============================================ */}
      <section className="py-24 lg:py-32 bg-[var(--color-charcoal)] grain-overlay relative text-white">
        <div className="relative max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <FadeIn direction="up">
            <H2 className="font-serif text-4xl lg:text-5xl font-light tracking-tight mb-6">
              Ready for Your{" "}
              <span className="italic text-[var(--color-teal-light)]">
                Fort Wayne Home?
              </span>
            </H2>
            <p className="text-lg text-white/60 leading-relaxed mb-10 max-w-2xl mx-auto">
              Browse our floor plans or visit our Auburn lot, 30 miles
              from Fort Wayne. We&apos;ll help you find the perfect home for your 
              Allen County property.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:+12603081457"
                
                className="btn-primary inline-flex items-center justify-center bg-[var(--color-teal)] text-white px-8 py-4 text-sm font-bold tracking-widest uppercase hover:bg-[var(--color-teal-dark)] transition-colors duration-300 rounded-lg"
              >
                Call (260) 308-1457
              </a>
              <Link
                href="/floor-plans"
                className="inline-flex items-center justify-center border border-white/20 text-white px-8 py-4 text-sm font-bold tracking-widest uppercase hover:bg-white/5 transition-colors duration-300 rounded-lg"
              >
                Browse Floor Plans
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* The contractor list is information, never a recommendation — see src/lib/referrals.ts */}
      <section className="pb-16 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <NoRecommendationNotice subject="contractors" />
        </div>
      </section>
    </>
  );
}
