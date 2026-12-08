import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleGrid, toSummary } from "@/components/article/ArticleCard";
import { Disclaimer, NewsletterInline, ReportError } from "@/components/article/ArticleFooterBoxes";
import { BylineBar } from "@/components/article/BylineBar";
import { Faq } from "@/components/article/Faq";
import { KeyTakeaways } from "@/components/article/KeyTakeaways";
import { PlaceholderBanner } from "@/components/article/PlaceholderBanner";
import { SourcesList } from "@/components/article/SourcesList";
import { TableOfContents } from "@/components/article/TableOfContents";
import { VideoSection } from "@/components/article/VideoSection";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { getAllArticles, getArticle, nextVideo, relatedArticles } from "@/lib/content/articles";
import { getAuthor } from "@/lib/content/authors";
import { buildMetadata } from "@/lib/seo";
import { articleLd, faqLd, videoLd } from "@/lib/structured-data";
import { getTopic } from "@/lib/topics";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return buildMetadata({
    title: { absolute: article.seoTitle },
    description: article.description,
    path: `/articles/${article.slug}`,
    noindex: article.placeholder,
    image: { url: article.heroImage, alt: article.heroAlt },
    article: {
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authorUrl: `/author/${article.author}`,
      section: getTopic(article.topic).title,
      tags: article.tags,
    },
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound(); // unknown slugs render on request under Cache Components, so 404 them here

  const author = getAuthor(article.author)!; // existence is validated at load time
  const topic = getTopic(article.topic);
  const all = getAllArticles();
  const related = relatedArticles(article, all);
  const upNext = nextVideo(article, all);
  const { default: Body } = await import(`@content/articles/${slug}.mdx`);

  return (
    <article>
      <JsonLd data={articleLd(article, author)} />
      <JsonLd data={videoLd(article)} />
      <JsonLd data={faqLd(article.faq)} />
      <Container className="pt-6 sm:pt-8">
        <Breadcrumbs items={[{ label: topic.title, href: `/topics/${topic.slug}` }, { label: article.title }]} />
      </Container>

      <Container className="mt-6 grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="max-w-[70ch] min-w-0">
          {article.placeholder && <PlaceholderBanner />}

          <header>
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink sm:text-5xl">
              {article.title}
            </h1>
            <p className="mt-3 text-lg text-muted sm:text-xl">{article.subtitle ?? article.description}</p>
            <div className="mt-5">
              <BylineBar
                author={author}
                reviewedBy={article.reviewedBy}
                factCheckedAt={article.factCheckedAt}
                updatedAt={article.updatedAt}
                readingMinutes={article.readingMinutes}
              />
            </div>
          </header>

          <Image
            src={article.heroImage}
            alt={article.heroAlt}
            width={1200}
            height={630}
            preload
            sizes="(min-width: 1024px) 720px, 100vw"
            className="mt-6 w-full rounded-card border border-border"
          />

          <KeyTakeaways items={article.keyTakeaways} />
          <VideoSection youtubeId={article.youtubeId} title={article.title} />
          <TableOfContents headings={article.headings} variant="mobile" />

          <div className="article-body">
            <Body />
          </div>

          <Faq items={article.faq} />
          <SourcesList sources={article.sources} />
          <Disclaimer />
          <NewsletterInline />
          <ReportError slug={article.slug} />
        </div>

        <aside className="hidden lg:block">
          <TableOfContents headings={article.headings} variant="desktop" />
        </aside>
      </Container>

      <section aria-labelledby="related-heading" className="mt-12 border-t border-border bg-surface py-12">
        <Container>
          <h2 id="related-heading" className="text-2xl font-bold text-ink">
            Keep reading
          </h2>
          {related.length > 0 && (
            <div className="mt-6">
              <ArticleGrid articles={related.map(toSummary)} headingLevel="h3" />
            </div>
          )}
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-base">
            <Link href={`/topics/${topic.slug}`} className="font-semibold">
              More on {topic.title.toLowerCase()}
            </Link>
            {upNext && (
              <Link href={`/articles/${upNext.slug}`} className="font-semibold">
                Next video: {upNext.title}
              </Link>
            )}
          </p>
        </Container>
      </section>
    </article>
  );
}
