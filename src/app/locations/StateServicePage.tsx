// One page per neighbouring state we deliver to (/locations/ohio,
// /locations/michigan). Kyle, 2026-12-12: we deliver to every Ohio and
// Michigan county within about 100 miles of the Auburn showroom. A state gets
// ONE page that names those counties and explains what is different about
// placing a home there (who licenses the installer, who inspects), each fact
// from a public source named in the page file. No page per county: that would
// be the scaled place-name pattern AGENTS.md rules out.
import Link from "next/link";
import { H2 } from "@/components/Heading";
import { FAQSection } from "@/components/FAQSection";
import { NoRecommendationNotice } from "@/components/NoRecommendationNotice";
import { StructuredData, structuredData } from "@/lib/seo";
import { BUSINESS, businessAreaRef, dialable } from "@/lib/business";

export interface StateServicePageProps {
  state: string;
  stateAbbr: string;
  url: string;
  description: string;
  intro: string;
  /** Counties whose county seat is within about 100 miles of the showroom, nearest first. */
  counties: { name: string; seat: string }[];
  facts: { label: string; value: string }[];
  sections: { heading: string; paragraphs: string[] }[];
  contacts: { name: string; role: string; href: string }[];
  faqs: { question: string; answer: string }[];
  /** City pages in this state that we already publish. */
  cityPages: { href: string; label: string }[];
}

export function StateServicePage(p: StateServicePageProps) {
  const title = `Manufactured Homes Delivered to ${p.state}`;
  return (
    <div className="bg-[var(--color-cream)] text-[var(--color-charcoal)]">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            (() => {
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const { "@context": _ctx, ...node } = businessAreaRef({
                areaServed: p.counties.map((c) => ({ "@type": "AdministrativeArea", name: `${c.name} County, ${p.state}` })),
              });
              return node;
            })(),
            (() => {
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const { "@context": _ctx, ...node } = structuredData.webPage({ url: p.url, name: title, description: p.description });
              return node;
            })(),
          ],
        }}
      />

      <section className="bg-[var(--color-charcoal)] text-[var(--color-cream)] py-8 lg:py-10">
        <div className="max-w-5xl mx-auto px-6 lg:px-8">
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-[var(--color-lime-on-dark)] mb-2">
            Champion Homes · Delivered from Auburn, IN
          </p>
          <h1 className="font-serif text-3xl lg:text-5xl font-light tracking-tight mb-3">
            Manufactured Homes <span className="italic text-[var(--color-teal-light)]">in {p.state}</span>
          </h1>
          <p className="text-base text-white/80 max-w-3xl leading-relaxed">{p.intro}</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-10 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {p.sections.map((s) => (
            <section key={s.heading}>
              <H2 className="font-serif text-2xl font-light mb-3">{s.heading}</H2>
              {s.paragraphs.map((para) => (
                <p key={para.slice(0, 40)} className="text-[var(--color-charcoal)]/85 leading-relaxed mb-3">
                  {para}
                </p>
              ))}
            </section>
          ))}

          <section>
            <H2 className="font-serif text-2xl font-light mb-3">{p.state} counties we deliver to</H2>
            <p className="text-[var(--color-charcoal)]/85 leading-relaxed mb-4">
              Every county whose county seat is within about 100 miles of our Auburn showroom, nearest first. Freight is quoted per
              route as its own line on your quote.
            </p>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              {p.counties.map((c) => (
                <li key={c.name}>
                  <span className="font-semibold">{c.name} County</span>{" "}
                  <span className="text-[var(--color-charcoal)]/75">({c.seat})</span>
                </li>
              ))}
            </ul>
            {p.cityPages.length > 0 && (
              <p className="text-sm mt-4">
                Town pages:{" "}
                {p.cityPages.map((c, i) => (
                  <span key={c.href}>
                    {i > 0 && ", "}
                    <Link href={c.href} className="text-[var(--color-teal)] underline underline-offset-4">
                      {c.label}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <div className="bg-white rounded-xl border border-[var(--color-charcoal)]/10 p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-3">At a glance</h2>
            <dl className="space-y-2 text-sm">
              {p.facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-[var(--color-charcoal)]/70">{f.label}</dt>
                  <dd className="font-semibold">{f.value}</dd>
                </div>
              ))}
              <div>
                <dt className="text-[var(--color-charcoal)]/70">Freight</dt>
                <dd className="font-semibold">Quoted per route</dd>
              </div>
            </dl>
          </div>
          <div className="bg-white rounded-xl border border-[var(--color-charcoal)]/10 p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-3">Who to call in {p.state}</h2>
            <ul className="space-y-3 text-sm">
              {p.contacts.map((c) => (
                <li key={c.name}>
                  <a href={c.href} className="font-semibold text-[var(--color-teal)] underline underline-offset-4" rel="noopener">
                    {c.name}
                  </a>
                  <p className="text-[var(--color-charcoal)]/80">{c.role}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-[var(--color-charcoal)] text-white rounded-xl p-5">
            <p className="font-semibold mb-2">Ask for a line-item quote</p>
            <p className="text-sm text-white/80 mb-4">Tell us the plan and your {p.state} address; freight comes back as its own line.</p>
            <div className="flex flex-col gap-2">
              <Link href="/contact-us" className="btn-primary text-center">Get a quote</Link>
              <a href={`tel:${dialable(BUSINESS.telephone)}`} className="text-center underline">
                Call {BUSINESS.phoneDisplay}
              </a>
              <Link href="/showroom" className="text-center underline">Visit the Auburn showroom</Link>
            </div>
          </div>
        </aside>
      </div>

      <div className="max-w-5xl mx-auto px-6 lg:px-8 pb-10">
        <NoRecommendationNotice subject="contractors" />
      </div>

      <FAQSection title={`${title}: Questions`} faqs={p.faqs} />
    </div>
  );
}
