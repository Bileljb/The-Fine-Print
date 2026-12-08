export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { pageCount, pageHref } from "@/lib/pagination";
import { getAllArticles } from "@/lib/content/articles";
import { getAllTerms } from "@/lib/content/glossary";
import { getPage } from "@/lib/content/pages";
import { indexableArticles, indexableAuthors, indexableTopics, indexableTrustPages, TRUST_PAGES } from "@/lib/indexing";
import { absoluteUrl } from "@/lib/seo";
import { tools } from "@/lib/tools";

/** Only indexable URLs are listed, each dated from its content. */
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = indexableArticles();
  const terms = getAllTerms();
  const newest = (dates: string[]) => dates.sort().at(-1);
  // Listing pages change when any article or page does.
  const siteUpdated = newest([...articles.map((a) => a.updatedAt), ...TRUST_PAGES.map((s) => getPage(s).updatedAt)]);
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    ...(lastModified ? { lastModified } : {}),
  });

  const total = pageCount(getAllArticles().length);
  return [
    entry("/", siteUpdated),
    entry("/articles", siteUpdated),
    ...Array.from({ length: total - 1 }, (_, i) => entry(pageHref(i + 2), siteUpdated)),
    entry("/topics", siteUpdated),
    entry("/tools"),
    ...tools.map((t) => entry(`/tools/${t.id}`)),
    ...articles.map((a) => entry(`/articles/${a.slug}`, a.updatedAt)),
    ...indexableTopics().map((slug) =>
      entry(`/topics/${slug}`, newest(articles.filter((a) => a.topic === slug).map((a) => a.updatedAt))),
    ),
    ...indexableAuthors().map((key) =>
      entry(`/author/${key}`, newest(articles.filter((a) => a.author === key).map((a) => a.updatedAt))),
    ),
    ...indexableTrustPages().map((slug) => entry(`/${slug}`, getPage(slug).updatedAt)),
    entry("/glossary", newest(terms.map((t) => t.updatedAt))),
    ...terms.map((t) => entry(`/glossary/${t.slug}`, t.updatedAt)),
    // /videos is noindexed until it has videos, so it's only listed then.
    ...(getAllArticles().some((a) => a.youtubeId) ? [entry("/videos", siteUpdated)] : []),
  ];
}
