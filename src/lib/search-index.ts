import { getAllArticles } from "./content/articles";
import { getAllTerms } from "./content/glossary";
import { getPage } from "./content/pages";
import { getToolPage } from "./content/tool-pages";
import { TRUST_PAGES } from "./indexing";
import { tools } from "./tools";
import { getTopic, topics } from "./topics";

export type SearchType = "article" | "tool" | "term" | "topic" | "page";

export type SearchEntry = {
  type: SearchType;
  title: string;
  description: string;
  url: string;
  /** Extra words people might search for (tags, aliases, headings). Not shown. */
  keywords: string;
};

/** Everything a visitor can reach, flattened for client-side search (served as /search-index.json). */
export function buildSearchIndex(): SearchEntry[] {
  return [
    ...getAllArticles().map((a) => ({
      type: "article" as const,
      title: a.title,
      description: a.description,
      url: `/articles/${a.slug}`,
      keywords: [getTopic(a.topic).title, ...a.tags, ...a.headings.map((h) => h.text)].join(" "),
    })),
    ...tools.map((t) => ({
      type: "tool" as const,
      title: t.name,
      description: getToolPage(t.id).description,
      url: `/tools/${t.id}`,
      keywords: `calculator ${t.blurb}`,
    })),
    ...getAllTerms().map((t) => ({
      type: "term" as const,
      title: t.fullName ? `${t.term} (${t.fullName})` : t.term,
      description: t.definition,
      url: `/glossary/${t.slug}`,
      keywords: ["definition meaning", ...t.aliases].join(" "),
    })),
    ...topics.map((t) => ({
      type: "topic" as const,
      title: t.title,
      description: t.blurb,
      url: `/topics/${t.slug}`,
      keywords: "topic",
    })),
    ...TRUST_PAGES.map((slug) => {
      const page = getPage(slug);
      return { type: "page" as const, title: page.title, description: page.intro, url: `/${slug}`, keywords: "" };
    }),
  ];
}
