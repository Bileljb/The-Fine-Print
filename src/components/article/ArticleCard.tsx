import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { getTopic, type TopicSlug } from "@/lib/topics";

/** The serializable subset of an article that list views need. */
export type ArticleSummary = {
  slug: string;
  title: string;
  description: string;
  topic: TopicSlug;
  publishedAt: string;
  readingMinutes: number;
  heroImage: string;
  heroAlt: string;
};

export function toSummary(a: ArticleSummary): ArticleSummary {
  const { slug, title, description, topic, publishedAt, readingMinutes, heroImage, heroAlt } = a;
  return { slug, title, description, topic, publishedAt, readingMinutes, heroImage, heroAlt };
}

export function ArticleCard({
  article,
  headingLevel: Heading = "h2",
  eager = false,
}: {
  article: ArticleSummary;
  headingLevel?: "h2" | "h3";
  /** Load the image right away (use for a card that is likely the LCP element). */
  eager?: boolean;
}) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors focus-within:border-navy hover:border-navy">
      <Image
        src={article.heroImage}
        alt={article.heroAlt}
        width={1200}
        height={630}
        sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className="aspect-[1200/630] w-full border-b border-border object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-sm font-semibold tracking-wide text-muted uppercase">{getTopic(article.topic).title}</p>
        <Heading className="text-xl leading-snug font-bold">
          <Link
            href={`/articles/${article.slug}`}
            className="text-ink no-underline after:absolute after:inset-0 hover:underline"
          >
            {article.title}
          </Link>
        </Heading>
        <p className="text-base text-muted">{article.description}</p>
        <p className="mt-auto pt-2 text-sm text-muted">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> · {article.readingMinutes} min
          read
        </p>
      </div>
    </article>
  );
}

export function ArticleGrid({
  articles,
  headingLevel,
  eagerFirst = false,
}: {
  articles: ArticleSummary[];
  headingLevel?: "h2" | "h3";
  /** Set when the grid starts above the fold, so the first image isn't lazy-loaded. */
  eagerFirst?: boolean;
}) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a, i) => (
        <li key={a.slug}>
          <ArticleCard article={a} headingLevel={headingLevel} eager={eagerFirst && i === 0} />
        </li>
      ))}
    </ul>
  );
}
