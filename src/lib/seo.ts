import type { Metadata } from "next";
import { site } from "./site";

/** Absolute URL on the site, e.g. absoluteUrl("/articles") -> "https://domain/articles". */
export function absoluteUrl(path = "/"): string {
  return new URL(path, site.url).toString();
}

export const HOME_DESCRIPTION =
  "How banks, card companies, apps and stores make money from you, explained in simple drawings, with every source linked and our own math shown step by step.";

/** RSS discovery link; repeated on every page because `alternates` is replaced, not merged. */
export const RSS_ALTERNATE = { "application/rss+xml": [{ url: "/feed.xml", title: `${site.name} articles` }] };

const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name}: ${site.tagline}`,
};

type SeoInput = {
  /** A plain title gets the " | The Fine Print" template; use { absolute } to skip it. */
  title: string | { absolute: string };
  description: string;
  /** Path of the page, used for the canonical URL and og:url. */
  path: string;
  noindex?: boolean;
  /** The route has its own opengraph-image file; don't set the default (it would override the file). */
  hasOwnImage?: boolean;
  /** Explicit share image (e.g. an article's hero), used instead of the default. */
  image?: { url: string; alt: string };
  article?: {
    publishedTime: string;
    modifiedTime: string;
    authorUrl: string;
    section: string;
    tags: string[];
  };
};

/**
 * Full metadata for a page: canonical, Open Graph, Twitter and robots.
 * Next.js replaces (does not merge) nested objects like openGraph between
 * layouts and pages, so every page builds the whole set here.
 * Share images come from the opengraph-image files, which take priority.
 */
export function buildMetadata({ title, description, path, noindex, hasOwnImage, image, article }: SeoInput): Metadata {
  const ownImage = hasOwnImage ?? false;
  const shareImage = image ? { url: image.url, width: 1200, height: 630, alt: image.alt } : DEFAULT_OG_IMAGE;
  const plainTitle = typeof title === "string" ? title : title.absolute;
  return {
    title,
    description,
    alternates: { canonical: path, types: RSS_ALTERNATE },
    openGraph: {
      siteName: site.name,
      locale: "en_US",
      url: path,
      title: plainTitle,
      description,
      // Default share image, unless the route has its own opengraph-image file.
      // (Explicit images here would replace that file-based image, despite the docs.)
      ...(ownImage ? {} : { images: [shareImage] }),
      ...(article
        ? {
            type: "article",
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: [article.authorUrl],
            section: article.section,
            tags: article.tags,
          }
        : { type: "website" }),
    },
    twitter: {
      card: "summary_large_image",
      title: plainTitle,
      description,
      ...(ownImage ? {} : { images: [shareImage.url] }),
    },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}
