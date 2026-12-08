import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArticleGrid, toSummary } from "@/components/article/ArticleCard";
import { PlaceholderBanner } from "@/components/article/PlaceholderBanner";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { YouTubeIcon } from "@/components/layout/YouTubeIcon";
import { getAllArticles } from "@/lib/content/articles";
import { getAllAuthors, getAuthor } from "@/lib/content/authors";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { profilePageLd } from "@/lib/structured-data";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return getAllAuthors().map((a) => ({ name: a.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = getAuthor((await params).name);
  if (!author) notFound();
  return buildMetadata({
    title: `${author.name}, ${author.role}`,
    description: author.bio.length <= 160 ? author.bio : `${author.bio.slice(0, 157).trimEnd()}...`,
    path: `/author/${author.key}`,
    noindex: author.placeholder,
  });
}

export default async function AuthorPage({ params }: Props) {
  const author = getAuthor((await params).name);
  if (!author) notFound();
  const articles = getAllArticles()
    .filter((a) => a.author === author.key)
    .map(toSummary);
  const links = [
    { label: "YouTube", href: author.links.youtube ?? site.youtubeUrl },
    ...(author.links.website ? [{ label: "Website", href: author.links.website }] : []),
    ...(author.links.x ? [{ label: "X", href: author.links.x }] : []),
  ];

  return (
    <Container className="py-8 sm:py-12">
      <JsonLd data={profilePageLd(author)} />
      <Breadcrumbs items={[{ label: "About", href: "/about" }, { label: author.name }]} />
      <div className="mt-6">
        {author.placeholder && (
          <PlaceholderBanner message="This bio is a placeholder. Replace it in content/authors with an honest background before launch." />
        )}
      </div>

      <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <DoodleAvatar name={author.name} src={author.avatar} />
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{author.name}</h1>
          <p className="mt-1 font-hand text-2xl text-navy">{author.role}</p>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,70ch)_1fr]">
        <section aria-labelledby="bio-heading">
          <h2 id="bio-heading" className="sr-only">
            Biography
          </h2>
          <p className="text-ink">{author.bio}</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 font-semibold"
                >
                  {l.label === "YouTube" && <YouTubeIcon className="size-5 text-alert" />}
                  {l.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {author.focus.length > 0 && (
          <section aria-labelledby="focus-heading" className="rounded-card bg-sky p-5">
            <h2 id="focus-heading" className="font-hand text-2xl text-navy">
              Areas of focus
            </h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {author.focus.map((f) => (
                <li key={f} className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-ink">
                  {f}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section aria-labelledby="articles-heading" className="mt-12">
        <h2 id="articles-heading" className="text-2xl font-bold text-ink">
          Articles by {author.name}
        </h2>
        <div className="mt-6">
          {articles.length > 0 ? (
            <ArticleGrid articles={articles} headingLevel="h3" />
          ) : (
            <p className="text-muted">No articles yet.</p>
          )}
        </div>
      </section>
    </Container>
  );
}

/** Photo if provided, otherwise a hand-drawn style initial in a highlighter circle. */
function DoodleAvatar({ name, src }: { name: string; src: string | null }) {
  if (src) {
    return (
      <Image
        src={src}
        alt={`Photo of ${name}`}
        width={112}
        height={112}
        className="size-28 rounded-full border-2 border-ink object-cover"
      />
    );
  }
  return (
    <div
      aria-hidden
      className="flex size-28 shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-highlight font-hand text-6xl text-ink"
    >
      {name.charAt(0)}
    </div>
  );
}
