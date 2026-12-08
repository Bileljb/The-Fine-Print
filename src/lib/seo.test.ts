import { describe, expect, it } from "vitest";
import type { Article } from "./content/articles";
import type { Author } from "./content/schema";
import { buildLlmsTxt, buildRss, escapeXml } from "./feeds";
import { validateRedirects } from "./redirects";
import { absoluteUrl, buildMetadata } from "./seo";
import { articleLd, breadcrumbLd, faqLd, profilePageLd, videoLd } from "./structured-data";

const article: Article = {
  title: "How Banks Make Money & Why <It> Matters",
  seoTitle: "How Banks Make Money",
  description: "x".repeat(150),
  slug: "how-banks-make-money",
  topic: "banking",
  tags: ["savings", "fdic"],
  keyword: "how banks make money",
  secondaryKeywords: [],
  author: "bilel",
  reviewedBy: null,
  publishedAt: "2026-12-01",
  updatedAt: "2026-12-03",
  factCheckedAt: "2026-12-03",
  youtubeId: null,
  videoDuration: null,
  heroImage: "/images/articles/how-banks-make-money/hero.webp",
  heroAlt: "Stick figure at a bank",
  keyTakeaways: ["a takeaway here", "b takeaway here", "c takeaway here"],
  tool: null,
  faq: [],
  sources: [{ label: "FDIC", url: "https://www.fdic.gov/", year: 2026 }],
  placeholder: false,
  headings: [],
  readingMinutes: 5,
};

const author: Author = {
  key: "bilel",
  name: "Bilel",
  role: "Creator",
  bio: "An honest bio that is long enough.",
  avatar: null,
  focus: ["Banking"],
  links: {},
  placeholder: false,
};

describe("buildMetadata", () => {
  it("sets canonical, Open Graph, Twitter and RSS together", () => {
    const m = buildMetadata({ title: "Topics", description: "d", path: "/topics" });
    expect(m.alternates?.canonical).toBe("/topics");
    expect(m.alternates?.types).toHaveProperty("application/rss+xml");
    expect(m.openGraph).toMatchObject({ url: "/topics", title: "Topics", type: "website", siteName: "The Fine Print" });
    expect(m.twitter).toMatchObject({ card: "summary_large_image" });
    expect(m.robots).toBeUndefined();
  });

  it("marks articles and noindex pages", () => {
    const m = buildMetadata({
      title: { absolute: "T" },
      description: "d",
      path: "/a",
      noindex: true,
      article: {
        publishedTime: "2026-12-01",
        modifiedTime: "2026-12-02",
        authorUrl: "/author/b",
        section: "S",
        tags: [],
      },
    });
    expect(m.openGraph).toMatchObject({ type: "article", publishedTime: "2026-12-01", title: "T" });
    expect(m.robots).toEqual({ index: false, follow: true });
  });
});

describe("structured data", () => {
  it("builds an Article with author, dates and publisher", () => {
    const ld = articleLd(article, author);
    expect(ld).toMatchObject({
      "@type": "Article",
      headline: article.title,
      datePublished: "2026-12-01",
      dateModified: "2026-12-03",
      articleSection: "Banking",
      author: { "@type": "Person", name: "Bilel", url: absoluteUrl("/author/bilel") },
    });
  });

  it("only emits VideoObject when a video is linked", () => {
    expect(videoLd(article)).toBeNull();
    const ld = videoLd({ ...article, youtubeId: "dQw4w9WgXcQ", videoDuration: "PT8M1S" });
    expect(ld).toMatchObject({
      "@type": "VideoObject",
      duration: "PT8M1S",
      uploadDate: "2026-12-01",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("only emits FAQPage when there are questions", () => {
    expect(faqLd([])).toBeNull();
    expect(faqLd([{ q: "Is it safe?", a: "Yes, up to the limit." }])).toMatchObject({
      mainEntity: [{ "@type": "Question", name: "Is it safe?", acceptedAnswer: { text: "Yes, up to the limit." } }],
    });
  });

  it("numbers breadcrumbs and leaves the current page without a URL", () => {
    const ld = breadcrumbLd([
      { label: "Home", href: "/" },
      { label: "Banking", href: "/topics/banking" },
      { label: "Now" },
    ]);
    expect(ld.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Banking", item: absoluteUrl("/topics/banking") },
      { "@type": "ListItem", position: 3, name: "Now" },
    ]);
  });

  it("wraps the author in a ProfilePage", () => {
    expect(profilePageLd(author)).toMatchObject({
      "@type": "ProfilePage",
      mainEntity: { "@type": "Person", name: "Bilel" },
    });
  });
});

describe("feeds", () => {
  it("escapes XML special characters", () => {
    expect(escapeXml(`a & <b> "c" 'd'`)).toBe("a &amp; &lt;b&gt; &quot;c&quot; &apos;d&apos;");
  });

  it("builds an RSS item per article with an RFC 822 date", () => {
    const rss = buildRss([article]);
    expect(rss).toContain("<title>How Banks Make Money &amp; Why &lt;It&gt; Matters</title>");
    expect(rss).toContain(`<guid isPermaLink="true">${absoluteUrl("/articles/how-banks-make-money")}</guid>`);
    expect(rss).toContain("<pubDate>Tue, 01 Dec 2026 00:00:00 GMT</pubDate>");
    expect(rss).toContain("<lastBuildDate>Thu, 03 Dec 2026 00:00:00 GMT</lastBuildDate>");
  });

  it("is still a valid channel with no articles", () => {
    const rss = buildRss([]);
    expect(rss).toContain("<channel>");
    expect(rss).not.toContain("<item>");
    expect(rss).not.toContain("lastBuildDate");
  });

  it("lists articles, topics and tools in llms.txt", () => {
    const txt = buildLlmsTxt({
      articles: [article],
      tools: [{ id: "savings-yield", name: "Savings Yield Calculator", blurb: "Compare rates." }],
      topics: [{ slug: "banking", title: "Banking" }],
    });
    expect(txt.startsWith("# The Fine Print\n\n> ")).toBe(true);
    expect(txt).toContain(`- [Banking](${absoluteUrl("/topics/banking")})`);
    expect(txt).toContain(`(${absoluteUrl("/tools/savings-yield")}): Compare rates.`);
  });
});

describe("validateRedirects", () => {
  it("defaults to permanent", () => {
    expect(validateRedirects([{ source: "/articles/old", destination: "/articles/new" }])).toEqual([
      { source: "/articles/old", destination: "/articles/new", permanent: true },
    ]);
  });

  it.each([
    ["a self-redirect", [{ source: "/a", destination: "/a" }], /itself/],
    [
      "a duplicate source",
      [
        { source: "/a", destination: "/b" },
        { source: "/a", destination: "/c" },
      ],
      /twice/,
    ],
    [
      "a chain",
      [
        { source: "/a", destination: "/b" },
        { source: "/b", destination: "/c" },
      ],
      /chain/,
    ],
    ["an external URL", [{ source: "/a", destination: "https://evil.example" }], /Invalid/],
    ["uppercase paths", [{ source: "/Old", destination: "/new" }], /Invalid/],
  ])("rejects %s", (_, input, error) => {
    expect(() => validateRedirects(input)).toThrow(error);
  });
});
