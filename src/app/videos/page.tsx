import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { YouTubeIcon } from "@/components/layout/YouTubeIcon";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";
import { getAllArticles } from "@/lib/content/articles";
import { formatDate, formatDuration } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { getTopic } from "@/lib/topics";

function videos() {
  return getAllArticles().filter((a) => a.youtubeId && a.videoDuration);
}

export function generateMetadata(): Metadata {
  return buildMetadata({
    title: "Videos: How Money Really Works",
    description:
      "Every Fine Print video in one place: short doodle explainers on how banks, card companies, apps and stores make money from you, each with a full article.",
    path: "/videos",
    // An empty grid is a thin page; index it once there are videos.
    noindex: videos().length === 0,
  });
}

export default function VideosPage() {
  const list = videos();
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Videos" }]} />
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        All <Mark>videos</Mark>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">
        Each video comes with an article: every source, the math step by step, and a tool for your own numbers.
      </p>

      {list.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-card border border-dashed border-navy/40 bg-surface p-10 text-center">
          <YouTubeIcon className="size-12 text-alert" />
          <p className="font-hand text-2xl text-navy">The first videos are on their way.</p>
          <a href={site.youtubeUrl} target="_blank" rel="noopener" className="font-semibold">
            Watch The Fine Print on YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      ) : (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a, i) => (
            <li key={a.slug}>
              <article className="relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface hover:border-navy">
                <div className="relative aspect-video bg-ink">
                  <Image
                    src={`https://i.ytimg.com/vi/${a.youtubeId}/hqdefault.jpg`}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                    loading={i === 0 ? "eager" : "lazy"}
                    className="object-cover"
                  />
                  <span className="absolute right-2 bottom-2 rounded bg-ink/85 px-1.5 py-0.5 text-sm font-semibold text-surface tabular">
                    <span className="sr-only">Length </span>
                    {formatDuration(a.videoDuration!)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-5">
                  <p className="text-sm font-semibold tracking-wide text-muted uppercase">{getTopic(a.topic).title}</p>
                  <h2 className="text-xl leading-snug font-bold">
                    <Link
                      href={`/articles/${a.slug}`}
                      className="text-ink no-underline after:absolute after:inset-0 hover:underline"
                    >
                      {a.title}
                    </Link>
                  </h2>
                  <p className="mt-auto pt-2 text-sm text-muted">
                    <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time> · Watch and read
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
