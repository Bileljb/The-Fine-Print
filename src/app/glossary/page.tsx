import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";
import { getAllTerms, termsByLetter } from "@/lib/content/glossary";
import { buildMetadata } from "@/lib/seo";
import { definedTermSetLd } from "@/lib/structured-data";

export const metadata: Metadata = buildMetadata({
  title: "Money Glossary: Plain-English Definitions",
  description:
    "Plain-English definitions of the money terms banks, card companies and apps use, from APR and APY to overdraft fees, grace periods and deferred interest.",
  path: "/glossary",
});

export default function GlossaryPage() {
  const terms = getAllTerms();
  const groups = termsByLetter(terms);

  return (
    <Container className="py-8 sm:py-12">
      <JsonLd data={definedTermSetLd(terms)} />
      <Breadcrumbs items={[{ label: "Glossary" }]} />
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Money <Mark>glossary</Mark>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        {terms.length} money terms in plain English. Each one links to the articles that explain it in more depth.
      </p>

      <nav aria-label="Jump to letter" className="mt-8">
        <ul className="flex flex-wrap gap-1.5">
          {groups.map(([letter]) => (
            <li key={letter}>
              <a
                href={`#letter-${letter}`}
                className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-surface font-semibold text-ink no-underline hover:border-navy"
              >
                {letter}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 space-y-10">
        {groups.map(([letter, list]) => (
          <section key={letter} aria-labelledby={`letter-${letter}`}>
            <h2 id={`letter-${letter}`} className="scroll-mt-24 font-hand text-4xl text-navy">
              {letter}
            </h2>
            <dl className="mt-3 grid gap-3 md:grid-cols-2">
              {list.map((t) => (
                <div
                  key={t.slug}
                  className="relative rounded-card border border-border bg-surface p-5 hover:border-navy"
                >
                  <dt className="text-lg font-bold">
                    <Link
                      href={`/glossary/${t.slug}`}
                      className="text-ink no-underline after:absolute after:inset-0 hover:underline"
                    >
                      {t.term}
                    </Link>
                    {t.fullName && <span className="ml-2 text-base font-normal text-muted">({t.fullName})</span>}
                  </dt>
                  <dd className="mt-1 text-base text-muted">{t.definition}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Container>
  );
}
