import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleGrid, toSummary } from "@/components/article/ArticleCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { getArticle } from "@/lib/content/articles";
import { articlesMentioning, getAllTerms, getTerm } from "@/lib/content/glossary";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { definedTermLd } from "@/lib/structured-data";
import { getTopic } from "@/lib/topics";

type Props = { params: Promise<{ term: string }> };

export function generateStaticParams() {
  return getAllTerms().map((t) => ({ term: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const term = getTerm((await params).term);
  if (!term) notFound();
  return buildMetadata({
    title: `${term.term}: What It Means`, // ≤ 60 with the site name for every term
    description: term.definition,
    path: `/glossary/${term.slug}`,
  });
}

export default async function GlossaryTermPage({ params }: Props) {
  const term = getTerm((await params).term);
  if (!term) notFound();
  const { default: Body } = await import(`@content/glossary/${term.slug}.mdx`);
  const topic = getTopic(term.topic);
  const related = term.related.map((slug) => getTerm(slug)!);
  const articles = articlesMentioning(term)
    .map((slug) => getArticle(slug))
    .filter((a) => a !== undefined)
    .map(toSummary);

  return (
    <Container className="py-8 sm:py-12">
      <JsonLd data={definedTermLd(term)} />
      <Breadcrumbs items={[{ label: "Glossary", href: "/glossary" }, { label: term.term }]} />

      <div className="mt-6 grid gap-x-12 lg:grid-cols-[minmax(0,70ch)_1fr]">
        <article>
          <p className="font-hand text-2xl text-navy">
            Money glossary · <Link href={`/topics/${topic.slug}`}>{topic.title}</Link>
          </p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{term.term}</h1>
          {term.fullName && <p className="mt-1 text-lg text-muted">{term.fullName}</p>}
          <p className="mt-6 rounded-card bg-sky p-5 text-lg text-ink">{term.definition}</p>
          <div className="article-body mt-6">
            <Body />
          </div>
          <p className="mt-8 text-sm text-muted">
            Updated <time dateTime={term.updatedAt}>{formatDate(term.updatedAt)}</time>. Educational content, not
            financial advice. See our <Link href="/editorial-policy">editorial policy</Link>.
          </p>
        </article>

        {related.length > 0 && (
          <aside aria-labelledby="related-terms" className="mt-10 lg:mt-0">
            <h2 id="related-terms" className="font-hand text-2xl text-navy">
              Related terms
            </h2>
            <ul className="mt-3 space-y-2">
              {related.map((r) => (
                <li key={r.slug} className="rounded-card border border-border bg-surface p-4">
                  <Link href={`/glossary/${r.slug}`} className="font-bold">
                    {r.term}
                  </Link>
                  <p className="mt-1 text-sm text-muted">{r.definition}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4">
              <Link href="/glossary" className="font-semibold">
                All money terms A–Z
              </Link>
            </p>
          </aside>
        )}
      </div>

      {articles.length > 0 && (
        <section aria-labelledby="term-articles" className="mt-12">
          <h2 id="term-articles" className="text-2xl font-bold text-ink">
            Articles that explain {term.term}
          </h2>
          <div className="mt-6">
            <ArticleGrid articles={articles} headingLevel="h3" />
          </div>
        </section>
      )}
    </Container>
  );
}
