import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleGrid, toSummary } from "@/components/article/ArticleCard";
import { Faq } from "@/components/article/Faq";
import { YouTubeIcon } from "@/components/layout/YouTubeIcon";
import { JsonLd } from "@/components/seo/JsonLd";
import { ToolById, ToolFromUrl } from "@/components/tools/ToolRenderer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { getAllArticles } from "@/lib/content/articles";
import { getToolPage } from "@/lib/content/tool-pages";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { faqLd, webApplicationLd } from "@/lib/structured-data";
import { getTool } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const page = getToolPage(tool.id);
  return buildMetadata({
    title: { absolute: page.seoTitle },
    description: page.description,
    path: `/tools/${tool.id}`,
    hasOwnImage: true,
  });
}

/** Tool landing page: the calculator, how to use it, the formula (open), FAQ, related articles and video. */
export default async function ToolPage({ params }: Props) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  const page = getToolPage(tool.id);
  const related = getAllArticles().filter((a) => a.tool === tool.id);
  const withVideo = related.find((a) => a.youtubeId);

  return (
    <Container className="py-8 sm:py-12">
      <JsonLd data={webApplicationLd(tool, page.description)} />
      <JsonLd data={faqLd(page.faq)} />
      <Breadcrumbs items={[{ label: "Tools", href: "/tools" }, { label: tool.name }]} />
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{tool.name}</h1>
      <p className="mt-3 max-w-3xl text-lg text-muted sm:text-xl">{page.intro}</p>

      <div className="mt-8">
        {/* The static HTML shows the calculator with default numbers; on load it picks up ?params from the URL. */}
        <Suspense fallback={<ToolById id={tool.id} formulaOpen />}>
          <ToolFromUrl id={tool.id} />
        </Suspense>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="howto-heading">
          <h2 id="howto-heading" className="text-2xl font-bold text-ink">
            How to use it
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-ink marker:font-semibold marker:text-navy">
            {page.howTo.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <Faq items={page.faq} className="my-0" />
      </div>

      <section aria-labelledby="related-heading" className="mt-12">
        <h2 id="related-heading" className="text-2xl font-bold text-ink">
          Learn the details
        </h2>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-ink">
          <YouTubeIcon className="size-5 text-alert" />
          {withVideo ? (
            <Link href={`/articles/${withVideo.slug}`}>Watch the video: {withVideo.title}</Link>
          ) : (
            <a href={site.youtubeUrl} target="_blank" rel="noopener">
              Watch The Fine Print on YouTube
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </p>
        {related.length > 0 && (
          <div className="mt-6">
            <ArticleGrid articles={related.map(toSummary)} headingLevel="h3" />
          </div>
        )}
      </section>

      <p className="mt-10 max-w-3xl text-sm text-muted">
        This calculator gives estimates for education, not financial advice. Read how we check our math in our{" "}
        <Link href="/editorial-policy">editorial policy</Link>.
      </p>
    </Container>
  );
}
