import { BookOpen, Calculator, CreditCard, FileSearch, HandCoins, Landmark, PlayCircle, Repeat } from "lucide-react";
import Link from "next/link";
import { ArticleGrid, toSummary } from "@/components/article/ArticleCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";
import { getAllArticles } from "@/lib/content/articles";
import { site } from "@/lib/site";
import { buildMetadata, HOME_DESCRIPTION } from "@/lib/seo";
import { getTopic, type TopicSlug } from "@/lib/topics";

export const metadata = buildMetadata({
  title: { absolute: `${site.name}: How Money Really Works` },
  description: HOME_DESCRIPTION,
  path: "/",
});

const promises = [
  {
    icon: <FileSearch aria-hidden className="size-7" />,
    title: "Every source, linked",
    body: "Each claim points to its primary source, with the year, so you can check it yourself.",
  },
  {
    icon: <BookOpen aria-hidden className="size-7" />,
    title: "Our math, shown",
    body: "We work the numbers step by step. No black boxes, no “trust us”.",
  },
  {
    icon: <Calculator aria-hidden className="size-7" />,
    title: "A tool for your numbers",
    body: "Free calculators that run in your browser. Your numbers never leave your device.",
  },
  {
    icon: <PlayCircle aria-hidden className="size-7" />,
    title: "The video, plus the details",
    body: "Watch the doodle explainer, or read the summary if you prefer.",
  },
];

// Topic hubs are built in Phase 4; links are already in their final shape.
const featuredTopics: { slug: TopicSlug; icon: React.ReactNode }[] = [
  { slug: "banking", icon: <Landmark aria-hidden className="size-6" /> },
  { slug: "credit-cards", icon: <CreditCard aria-hidden className="size-6" /> },
  { slug: "debt", icon: <HandCoins aria-hidden className="size-6" /> },
  { slug: "subscriptions", icon: <Repeat aria-hidden className="size-6" /> },
];

export default function HomePage() {
  const latest = getAllArticles().slice(0, 3).map(toSummary);
  return (
    <>
      <section className="border-b border-border">
        <Container className="py-16 sm:py-24">
          <p className="font-hand text-2xl text-navy">{site.tagline}</p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-ink sm:text-6xl">
            We read the <Mark>fine print</Mark> so you don&apos;t have to.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted sm:text-xl">
            Banks, card companies, apps and stores all have a way of making money from you. We draw it out, show the
            math, and tell you how to keep more of yours.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/articles">Read the articles</Button>
            <Button href="/tools" variant="secondary">
              Try the calculators
            </Button>
          </div>
        </Container>
      </section>

      <section aria-labelledby="promise-heading" className="py-16">
        <Container>
          <h2 id="promise-heading" className="text-3xl font-bold text-ink">
            Every video comes with a <Mark>companion article</Mark>
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((p) => (
              <li key={p.title}>
                <Card title={p.title} icon={p.icon} className="h-full">
                  {p.body}
                </Card>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="latest-heading" className="border-t border-border bg-surface py-16">
          <Container>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="latest-heading" className="text-3xl font-bold text-ink">
                Latest articles
              </h2>
              <Link href="/articles" className="font-semibold">
                See all articles
              </Link>
            </div>
            <div className="mt-8">
              <ArticleGrid articles={latest} headingLevel="h3" />
            </div>
          </Container>
        </section>
      )}

      <section aria-labelledby="topics-heading" className="border-t border-border py-16">
        <Container>
          <h2 id="topics-heading" className="text-3xl font-bold text-ink">
            Pick a topic
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredTopics.map(({ slug, icon }) => {
              const t = getTopic(slug);
              return (
                <li key={slug}>
                  <Card title={t.title} href={`/topics/${slug}`} icon={icon} className="h-full">
                    {t.blurb}
                  </Card>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>
    </>
  );
}
