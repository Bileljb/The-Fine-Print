import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";
import { getArticlesByTopic } from "@/lib/content/articles";
import { buildMetadata } from "@/lib/seo";
import { topics } from "@/lib/topics";

export const metadata: Metadata = buildMetadata({
  title: "Topics",
  description:
    "Browse The Fine Print by topic: banking, credit cards, debt and buy now pay later, subscriptions, saving and the psychology of spending, explained simply.",
  path: "/topics",
});

export default function TopicsPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Topics" }]} />
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Pick a <Mark>topic</Mark>
      </h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => {
          const count = getArticlesByTopic(t.slug).length;
          return (
            <li key={t.slug}>
              <Card
                title={t.title}
                href={`/topics/${t.slug}`}
                headingLevel="h2"
                eyebrow={count === 0 ? "Coming soon" : `${count} ${count === 1 ? "article" : "articles"}`}
                className="h-full"
              >
                {t.blurb}
              </Card>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
