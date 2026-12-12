import Link from "next/link";
import { generateMetadata as genMeta } from "@/lib/seo";
import { getApiFloorPlans } from "@/lib/api-content";
import { FAQSection } from "@/components/FAQSection";
import { sizeRows, type SizeRow } from "@/lib/home-sizes";

// Every Champion box size we sell, counted from the live catalogue. Sizes with
// three or more plans link to their own page (src/lib/home-sizes.ts); the rest
// are listed so a buyer looking for a 14×40 sees that we sell one and where.

export const metadata = genMeta({
  title: "Mobile Home Sizes: Single & Double Wide Dimensions",
  description:
    "Every Champion single wide and double wide size we sell, with the number of floor plans and the square feet of living space in each size.",
  keywords: [
    "mobile home sizes",
    "single wide mobile home sizes",
    "double wide mobile home dimensions",
    "manufactured home sizes",
    "14x60 mobile home",
    "16x76 mobile home",
    "28x56 double wide",
  ],
  url: "/home-sizes",
});

export const revalidate = 300;

function SizeTable({ title, rows }: { title: string; rows: SizeRow[] }) {
  if (rows.length === 0) return null;
  return (
    <section className="mb-12">
      <h2 className="font-serif text-2xl lg:text-3xl font-light mb-4">{title}</h2>
      <div className="overflow-x-auto rounded-xl border border-[var(--color-charcoal)]/10 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--color-cream-dark)] text-xs uppercase tracking-wider">
            <tr>
              <th scope="col" className="px-4 py-3">Size (ft)</th>
              <th scope="col" className="px-4 py-3">Floor plans</th>
              <th scope="col" className="px-4 py-3">Living space (sq ft)</th>
              <th scope="col" className="px-4 py-3">Ground covered (sq ft)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const label = `${r.width}×${r.length}`;
              return (
                <tr key={label} className="border-t border-[var(--color-charcoal)]/10">
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {r.slug ? (
                      <Link href={`/home-sizes/${r.slug}`} className="text-[var(--color-teal)] underline underline-offset-4">
                        {label}
                      </Link>
                    ) : (
                      label
                    )}
                  </th>
                  <td className="px-4 py-3">{r.count}</td>
                  <td className="px-4 py-3">
                    {r.sqftMin === 0 ? "" : r.sqftMin === r.sqftMax ? r.sqftMin.toLocaleString("en-US") : `${r.sqftMin.toLocaleString("en-US")}–${r.sqftMax.toLocaleString("en-US")}`}
                  </td>
                  <td className="px-4 py-3">{(r.width * r.length).toLocaleString("en-US")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function HomeSizesPage() {
  const rows = sizeRows(await getApiFloorPlans());
  const singles = rows.filter((r) => r.width < 24);
  const doubles = rows.filter((r) => r.width >= 24);
  const total = rows.reduce((n, r) => n + r.count, 0);
  const span = (list: SizeRow[]) =>
    list.length ? `${list[0].width}×${list[0].length} to ${list.at(-1)!.width}×${list.at(-1)!.length}` : "";

  return (
    <div className="bg-[var(--color-cream)] text-[var(--color-charcoal)]">
      <section className="bg-[var(--color-charcoal)] text-[var(--color-cream)] py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-[var(--color-lime-on-dark)] mb-2">Champion Homes · Auburn, Indiana</p>
          <h1 className="font-serif text-3xl lg:text-5xl font-light tracking-tight mb-3">
            Mobile Home Sizes <span className="italic text-[var(--color-teal-light)]">We Sell</span>
          </h1>
          <p className="text-base text-white/70 max-w-3xl leading-relaxed">
            {total > 0
              ? `${total} HUD-code floor plans in ${rows.length} sizes: single wides from ${span(singles)}, double wides from ${span(doubles)}. Pick a size to see its floor plans.`
              : "Our floor plans are being updated. Browse every plan or ask us for a size."}
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-10">
        <SizeTable title="Single wide sizes" rows={singles} />
        <SizeTable title="Double wide sizes" rows={doubles} />
        <p className="text-sm text-[var(--color-charcoal)]/80 max-w-3xl leading-relaxed">
          Sizes are Champion&rsquo;s nominal box sizes, width by length in feet. The finished home is smaller than its box, and each
          plan page gives its exact dimensions from Champion&rsquo;s drawing. Ground covered is the box alone, before steps, porches
          or decks. Sizes without a link have fewer than three plans; find them in{" "}
          <Link href="/floor-plans" className="text-[var(--color-teal)] underline underline-offset-4">all floor plans</Link>.
        </p>
      </div>

      <FAQSection
        title="Mobile Home Sizes: Questions"
        faqs={[
          {
            question: "What sizes do single wide mobile homes come in?",
            answer: singles.length
              ? `The single wides we sell run from ${span(singles)} feet, in ${singles.length} sizes. Most are 16 feet wide; 14-foot-wide homes suit narrower lots and routes.`
              : "Single wides are 14 to 18 feet wide and roughly 30 to 80 feet long.",
          },
          {
            question: "What sizes do double wide mobile homes come in?",
            answer: doubles.length
              ? `The double wides we sell run from ${span(doubles)} feet, in ${doubles.length} sizes. Each is built as two sections joined on your foundation.`
              : "Double wides are 24 to 32 feet wide once the two sections are joined.",
          },
          {
            question: "Why is the home smaller than its size?",
            answer: "The size is Champion's nominal box size. A home sold as 28 feet wide, for example, can measure under 27 feet once built. Each plan page lists the exact dimensions.",
          },
          {
            question: "Which size fits my lot?",
            answer: "That depends on your town or county's setbacks, lot coverage and any minimum home size. Ask the local zoning office what applies to your parcel before you choose a size.",
          },
        ]}
      />
    </div>
  );
}
