import type { Metadata } from "next";
import { ArticleListing, ArticlesHeading } from "@/components/article/ArticleListing";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { buildMetadata } from "@/lib/seo";
import { getAllArticles } from "@/lib/content/articles";

export const metadata: Metadata = buildMetadata({
  title: "Articles: How Money Really Works",
  description:
    "Every article explains how a bank, card company, app or store makes money from you, with all sources linked, our own math shown and a tool to try.",
  path: "/articles",
});

export default function ArticlesPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Articles" }]} />
      <ArticlesHeading />
      <div className="mt-8">
        <ArticleListing articles={getAllArticles()} page={1} />
      </div>
    </Container>
  );
}
