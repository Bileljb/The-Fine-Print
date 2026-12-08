import type {
  Article as ArticleLd,
  BreadcrumbList,
  DefinedTerm,
  DefinedTermSet,
  FAQPage,
  Organization,
  Person,
  ProfilePage,
  VideoObject,
  WebApplication,
  WebSite,
  WithContext,
} from "schema-dts";
import type { Article } from "./content/articles";
import type { Author } from "./content/schema";
import { absoluteUrl } from "./seo";
import { site } from "./site";
import { getTopic } from "./topics";

/** Stable ids so other nodes can reference the organization and site. */
export const ORG_ID = absoluteUrl("/#organization");
export const WEBSITE_ID = absoluteUrl("/#website");

export function organizationLd(): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: site.name,
    url: absoluteUrl("/"),
    logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png"), width: "512", height: "512" },
    description: site.tagline,
    sameAs: [site.youtubeUrl],
  };
}

/** The site, with a SearchAction pointing at /search?q=. */
export function websiteLd(): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: site.name,
    url: absoluteUrl("/"),
    inLanguage: "en-US",
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}` },
      // Google's documented property; not in the schema.org types, hence the spread.
      ...({ "query-input": "required name=search_term_string" } as object),
    },
  };
}

function personNode(author: Author): Exclude<Person, string> {
  return {
    "@type": "Person",
    name: author.name,
    url: absoluteUrl(`/author/${author.key}`),
    jobTitle: author.role,
    ...(author.avatar ? { image: absoluteUrl(author.avatar) } : {}),
  };
}

export function articleLd(article: Article, author: Author): WithContext<ArticleLd> {
  const url = absoluteUrl(`/articles/${article.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    // The share image is generated at /opengraph-image/og (see app/articles/[slug]/opengraph-image.tsx).
    image: [absoluteUrl(article.heroImage), `${url}/opengraph-image/og`],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: personNode(author),
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: url,
    articleSection: getTopic(article.topic).title,
    keywords: [article.keyword, ...article.secondaryKeywords, ...article.tags].join(", "),
    inLanguage: "en-US",
    isAccessibleForFree: true,
  };
}

/** Only for articles with a linked video. */
export function videoLd(article: Article): WithContext<VideoObject> | null {
  if (!article.youtubeId || !article.videoDuration) return null;
  const id = article.youtubeId;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: article.title,
    description: article.description,
    thumbnailUrl: [`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, `https://i.ytimg.com/vi/${id}/hqdefault.jpg`],
    uploadDate: article.publishedAt,
    duration: article.videoDuration,
    embedUrl: `https://www.youtube.com/embed/${id}`,
    contentUrl: `https://www.youtube.com/watch?v=${id}`,
  };
}

export function faqLd(faq: { q: string; a: string }[]): WithContext<FAQPage> | null {
  if (faq.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** Crumbs without an href (the current page) are listed without an `item` URL, which Google allows. */
export function breadcrumbLd(crumbs: { label: string; href?: string }[]): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: absoluteUrl(c.href) } : {}),
    })),
  };
}

export function profilePageLd(author: Author): WithContext<ProfilePage> {
  const links = [author.links.youtube ?? site.youtubeUrl, author.links.website, author.links.x].filter(
    (l): l is string => Boolean(l),
  );
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      ...personNode(author),
      description: author.bio,
      knowsAbout: author.focus,
      sameAs: links,
      worksFor: { "@id": ORG_ID },
    },
  };
}

/** Free, browser-based calculator on a tool page. */
export function webApplicationLd(tool: { id: string; name: string }, description: string): WithContext<WebApplication> {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description,
    url: absoluteUrl(`/tools/${tool.id}`),
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": ORG_ID },
  };
}

export const GLOSSARY_SET_ID = absoluteUrl("/glossary#set");

/** The glossary as a whole (on /glossary). */
export function definedTermSetLd(
  terms: { slug: string; term: string; definition: string }[],
): WithContext<DefinedTermSet> {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": GLOSSARY_SET_ID,
    name: `${site.name} money glossary`,
    url: absoluteUrl("/glossary"),
    hasDefinedTerm: terms.map((t) => ({
      "@type": "DefinedTerm",
      name: t.term,
      description: t.definition,
      url: absoluteUrl(`/glossary/${t.slug}`),
    })),
  };
}

/** One term page. */
export function definedTermLd(t: {
  slug: string;
  term: string;
  fullName?: string;
  definition: string;
}): WithContext<DefinedTerm> {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: t.term,
    ...(t.fullName ? { alternateName: t.fullName } : {}),
    description: t.definition,
    url: absoluteUrl(`/glossary/${t.slug}`),
    inDefinedTermSet: { "@id": GLOSSARY_SET_ID },
  };
}
