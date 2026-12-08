import type { Article } from "./content/articles";
import { absoluteUrl } from "./seo";
import { site } from "./site";
import { getTopic } from "./topics";

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** "2026-12-05" -> RFC 822 date at 00:00 UTC, as RSS requires. */
function rssDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}

/** RSS 2.0 feed of the given articles (newest first). */
export function buildRss(articles: Article[]): string {
  const items = articles
    .map((a) => {
      const url = absoluteUrl(`/articles/${a.slug}`);
      return `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rssDate(a.publishedAt)}</pubDate>
      <description>${escapeXml(a.description)}</description>
      <category>${escapeXml(getTopic(a.topic).title)}</category>
    </item>`;
    })
    .join("\n");
  const lastBuild = articles.length
    ? `\n    <lastBuildDate>${rssDate(
        articles
          .map((a) => a.updatedAt)
          .sort()
          .at(-1)!,
      )}</lastBuildDate>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${absoluteUrl("/")}</link>
    <description>${escapeXml(site.tagline)}</description>
    <language>en-us</language>
    <atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml" />${lastBuild}
${items}
  </channel>
</rss>
`;
}

type LlmsInput = {
  articles: Article[];
  tools: readonly { id: string; name: string; blurb: string }[];
  topics: { slug: string; title: string }[];
};

/** llms.txt (https://llmstxt.org): a short site summary and links to the key pages. */
export function buildLlmsTxt({ articles, tools, topics }: LlmsInput): string {
  const link = (title: string, path: string, note?: string) =>
    `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;
  const sections = [
    `# ${site.name}`,
    `> ${site.tagline} Companion site to the YouTube channel: each video gets an article with every source linked (with its year), our own calculations shown step by step, and a free calculator. Educational content, not financial advice.`,
    "## Articles",
    articles.length
      ? articles.map((a) => link(a.title, `/articles/${a.slug}`, a.description)).join("\n")
      : "- None published yet.",
    "## Topics",
    topics.length ? topics.map((t) => link(t.title, `/topics/${t.slug}`)).join("\n") : "- None published yet.",
    "## Tools",
    tools.map((t) => link(t.name, `/tools/${t.id}`, t.blurb)).join("\n"),
    "## Glossary",
    link(
      "Money glossary",
      "/glossary",
      "plain-English definitions of APR, APY, overdraft fees, deferred interest and more",
    ),
    "## About and trust",
    [
      link("About", "/about"),
      link("Editorial policy", "/editorial-policy", "how we source, fact-check and use AI"),
      link("Corrections", "/corrections"),
      link("How we make money", "/how-we-make-money"),
    ].join("\n"),
  ];
  return `${sections.join("\n\n")}\n`;
}
