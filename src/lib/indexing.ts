import { getAllArticles, type Article } from "./content/articles";
import { getAllAuthors } from "./content/authors";
import { getPage } from "./content/pages";
import { getTopicHub } from "./content/topic-hubs";
import { topics, type TopicSlug } from "./topics";

/**
 * One rule for what search engines should see. Robots meta, sitemap, RSS and
 * llms.txt all use these, so a noindexed page is never submitted anywhere.
 */
export function indexableArticles(): Article[] {
  return getAllArticles().filter((a) => !a.placeholder);
}

/** A hub is indexable once it has its own content and at least one indexable article. */
export function isTopicIndexable(slug: TopicSlug): boolean {
  const hub = getTopicHub(slug);
  return Boolean(hub && !hub.placeholder) && indexableArticles().some((a) => a.topic === slug);
}

export function indexableTopics(): TopicSlug[] {
  return topics.map((t) => t.slug).filter(isTopicIndexable);
}

export function indexableAuthors(): string[] {
  return getAllAuthors()
    .filter((a) => !a.placeholder)
    .map((a) => a.key);
}

/** Trust and legal pages rendered from content/pages. */
export const TRUST_PAGES = [
  "about",
  "editorial-policy",
  "corrections",
  "how-we-make-money",
  "contact",
  "privacy",
  "terms",
  "cookies",
] as const;

export function indexableTrustPages(): (typeof TRUST_PAGES)[number][] {
  return TRUST_PAGES.filter((slug) => !getPage(slug).placeholder);
}
