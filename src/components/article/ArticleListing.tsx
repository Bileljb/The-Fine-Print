import Link from "next/link";
import { Mark } from "@/components/ui/Mark";
import { cn } from "@/lib/cn";
import type { Article } from "@/lib/content/articles";
import { topics, type TopicSlug } from "@/lib/topics";
import { PAGE_SIZE, pageCount, pageHref } from "@/lib/pagination";
import { ArticleGrid, toSummary } from "./ArticleCard";

const chip = "inline-block rounded-full border px-4 py-2 text-sm font-semibold no-underline";
const chipIdle = "border-border bg-surface text-ink hover:border-navy";
const chipActive = "border-navy bg-navy text-surface";

/** Static topic filter: "All" is /articles, each topic links to its hub. */
export function TopicFilter({ articles, active }: { articles: Article[]; active: TopicSlug | null }) {
  const used = topics.filter((t) => articles.some((a) => a.topic === t.slug));
  return (
    <nav aria-label="Filter by topic">
      <ul className="flex flex-wrap gap-2">
        <li>
          <Link
            href="/articles"
            aria-current={active === null ? "page" : undefined}
            className={cn(chip, active === null ? chipActive : chipIdle)}
          >
            All
          </Link>
        </li>
        {used.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/topics/${t.slug}`}
              aria-current={active === t.slug ? "page" : undefined}
              className={cn(chip, active === t.slug ? chipActive : chipIdle)}
            >
              {t.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** One page of the all-articles list, with numbered pagination. */
export function ArticleListing({ articles, page }: { articles: Article[]; page: number }) {
  const total = pageCount(articles.length);
  const visible = articles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toSummary);
  return (
    <>
      <TopicFilter articles={articles} active={null} />
      <div className="mt-8">
        <ArticleGrid articles={visible} eagerFirst />
      </div>
      {total > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={pageHref(n)}
              aria-current={n === page ? "page" : undefined}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-full border font-semibold no-underline",
                n === page ? chipActive : chipIdle,
              )}
            >
              <span className="sr-only">Page </span>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

export function ArticlesHeading({ page }: { page?: number }) {
  return (
    <>
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        All <Mark>articles</Mark>
        {page && page > 1 && <span className="sr-only">, page {page}</span>}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        One article per video, with every source, our own math and a tool to try on your numbers.
      </p>
    </>
  );
}
