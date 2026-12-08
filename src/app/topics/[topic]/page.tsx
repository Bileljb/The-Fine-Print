import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calculator } from "lucide-react";
import { ArticleGrid, toSummary } from "@/components/article/ArticleCard";
import { TopicFilter } from "@/components/article/ArticleListing";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";
import { getAllArticles, getArticlesByTopic } from "@/lib/content/articles";
import { getAllTerms } from "@/lib/content/glossary";
import { getTopicHub } from "@/lib/content/topic-hubs";
import { isTopicIndexable } from "@/lib/indexing";
import { buildMetadata } from "@/lib/seo";
import { getTool } from "@/lib/tools";
import { topics, type Topic } from "@/lib/topics";

type Props = { params: Promise<{ topic: string }> };

function findTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  const hub = getTopicHub(topic.slug);
  return buildMetadata({
    title: hub ? { absolute: hub.seoTitle } : topic.title,
    description:
      hub?.description ??
      `${topic.blurb} Plain-English articles on ${topic.title.toLowerCase()} from The Fine Print, with every source linked and our own math shown.`,
    path: `/topics/${topic.slug}`,
    // Thin until it has its own content and a real article.
    noindex: !isTopicIndexable(topic.slug),
  });
}

/** Topic hub (pillar page): intro, key concepts, every article and tool in the topic. */
export default async function TopicPage({ params }: Props) {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  const hub = getTopicHub(topic.slug);
  const articles = getArticlesByTopic(topic.slug).map(toSummary);
  const tools = (hub?.tools ?? []).map((id) => getTool(id)!);
  const glossaryTerms = getAllTerms().filter((t) => t.topic === topic.slug);
  const Intro = hub ? (await import(`@content/topics/${topic.slug}.mdx`)).default : null;

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Topics", href: "/topics" }, { label: topic.title }]} />
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        <Mark>{topic.title}</Mark>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">{topic.blurb}</p>

      <div className="mt-6">
        <TopicFilter articles={getAllArticles()} active={topic.slug} />
      </div>

      {Intro && (
        <div className="article-body mt-8 max-w-[70ch]">
          <Intro />
        </div>
      )}

      <section aria-labelledby="topic-articles" className="mt-12">
        <h2 id="topic-articles" className="text-2xl font-bold text-ink">
          Articles on {topic.title.toLowerCase()}
        </h2>
        <div className="mt-6">
          {articles.length > 0 ? (
            <ArticleGrid articles={articles} headingLevel="h3" />
          ) : (
            <p className="rounded-card border border-dashed border-border bg-surface p-6 text-ink">
              No articles on this topic yet. New ones arrive with each video.
            </p>
          )}
        </div>
      </section>

      {hub && (
        <section aria-labelledby="topic-concepts" className="mt-12 max-w-[70ch]">
          <h2 id="topic-concepts" className="text-2xl font-bold text-ink">
            Key concepts
          </h2>
          <dl className="mt-4 divide-y divide-border rounded-card border border-border bg-surface">
            {hub.keyConcepts.map((c) => (
              <div key={c.term} className="p-5">
                <dt className="font-bold text-ink">{c.term}</dt>
                <dd className="mt-1 text-ink">{c.definition}</dd>
              </div>
            ))}
          </dl>
          {glossaryTerms.length > 0 && (
            <>
              <h3 className="mt-6 font-bold text-ink">More {topic.title.toLowerCase()} terms</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {glossaryTerms.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={`/glossary/${t.slug}`}
                      className="inline-block rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-semibold text-ink no-underline hover:border-navy"
                    >
                      {t.term}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-4 text-sm">
            <Link href="/glossary" className="font-semibold">
              All money terms A–Z
            </Link>
          </p>
        </section>
      )}

      {tools.length > 0 && (
        <section aria-labelledby="topic-tools" className="mt-12">
          <h2 id="topic-tools" className="text-2xl font-bold text-ink">
            Tools for your numbers
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {tools.map((t) => (
              <li key={t.id} className="flex items-start gap-3 rounded-card border border-border bg-surface p-5">
                <Calculator aria-hidden className="mt-1 size-6 shrink-0 text-navy" />
                <span>
                  <Link href={`/tools/${t.id}`} className="font-bold">
                    {t.name}
                  </Link>
                  <span className="block text-base text-muted">{t.blurb}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
