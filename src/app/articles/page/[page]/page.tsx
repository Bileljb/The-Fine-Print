import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticleListing, ArticlesHeading } from "@/components/article/ArticleListing";
import { pageCount } from "@/lib/pagination";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { buildMetadata } from "@/lib/seo";
import { getAllArticles } from "@/lib/content/articles";

type Props = { params: Promise<{ page: string }> };

/** Resolves "2" to 2; anything else (including "02" or out-of-range) to null. */
function parsePage(raw: string): number | null {
  const n = Number(raw);
  if (!Number.isInteger(n) || String(n) !== raw || n < 1 || n > pageCount(getAllArticles().length)) return null;
  return n;
}

// Cache Components needs at least one param, so page 1 is included (it redirects to /articles).
export function generateStaticParams() {
  const total = pageCount(getAllArticles().length);
  return Array.from({ length: total }, (_, i) => ({ page: String(i + 1) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = parsePage((await params).page);
  if (!page) notFound();
  return buildMetadata({
    title: `Articles, page ${page}`,
    description: `Page ${page} of every article on The Fine Print: how banks, card companies, apps and stores make money from you, with sources and our own math.`,
    path: `/articles/page/${page}`,
  });
}

export default async function ArticlesPageN({ params }: Props) {
  const page = parsePage((await params).page);
  if (!page) notFound();
  if (page === 1) permanentRedirect("/articles");

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Articles", href: "/articles" }, { label: `Page ${page}` }]} />
      <ArticlesHeading page={page} />
      <div className="mt-8">
        <ArticleListing articles={getAllArticles()} page={page} />
      </div>
    </Container>
  );
}
