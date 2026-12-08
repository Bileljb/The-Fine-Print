import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { loadRedirects } from "@/lib/redirects";
import { getTool } from "@/lib/tools";
import type { TopicSlug } from "@/lib/topics";
import { getAuthor } from "./authors";
import { splitFrontmatter } from "./frontmatter";
import { extractHeadings, extractImages, footnoteRefs, keywordIssues, readingMinutes, type Heading } from "./markdown";
import { articleFrontmatterSchema, type ArticleFrontmatter } from "./schema";

export type Article = ArticleFrontmatter & {
  headings: Heading[];
  readingMinutes: number;
};

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");
const PUBLIC_DIR = path.join(process.cwd(), "public");

function fail(file: string, message: string): never {
  throw new Error(`Invalid article content/articles/${file}:\n${message}`);
}

// Dev re-reads articles on every request, so each warning is printed once per process.
const warned = new Set<string>();
function warnOnce(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`⚠ ${message}`);
}

function loadArticle(file: string): Article {
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
  const { data, body } = splitFrontmatter(raw);

  const parsed = articleFrontmatterSchema.safeParse(data);
  if (!parsed.success) fail(file, z.prettifyError(parsed.error));
  const fm = parsed.data;

  if (`${fm.slug}.mdx` !== file) fail(file, `slug "${fm.slug}" must match the file name`);
  if (!getAuthor(fm.author)) fail(file, `author "${fm.author}" has no file in content/authors`);
  if (!fs.existsSync(path.join(PUBLIC_DIR, fm.heroImage))) fail(file, `heroImage not found: public${fm.heroImage}`);
  if (loadRedirects().some((r) => r.source === `/articles/${fm.slug}`)) {
    fail(file, `/articles/${fm.slug} is listed as a redirect source in content/redirects.json`);
  }
  if (fm.tool && !getTool(fm.tool)) fail(file, `tool "${fm.tool}" is not in src/lib/tools.ts`);
  for (const m of body.matchAll(/<Tool\s+id="([^"]+)"/g)) {
    if (!getTool(m[1])) fail(file, `<Tool id="${m[1]}" /> is not in src/lib/tools.ts`);
  }

  for (const n of footnoteRefs(body)) {
    if (n < 1 || n > fm.sources.length) {
      fail(file, `<Footnote n={${n}} /> but only ${fm.sources.length} source(s) are listed`);
    }
  }

  for (const img of extractImages(body)) {
    if (!img.alt) fail(file, `image ${img.src} has no alt text: ![Describe the image](${img.src})`);
    if (!img.src.startsWith("/")) fail(file, `image ${img.src} must be a file in public/, e.g. /images/articles/${fm.slug}/name.webp`);
    if (!fs.existsSync(path.join(PUBLIC_DIR, img.src))) {
      fail(file, `image not found: public${img.src}`);
    }
  }

  const missing = keywordIssues({ ...fm, body });
  if (missing.length) warnOnce(`content/articles/${file}: keyword "${fm.keyword}" is missing from ${missing.join(", ")}`);

  return { ...fm, headings: extractHeadings(body), readingMinutes: readingMinutes(body) };
}

let cache: Article[] | null = null;

/** All articles, newest first. Cached in production; re-read in dev so edits show up. */
export function getAllArticles(): Article[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const files = fs.existsSync(ARTICLES_DIR) ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".mdx") && !f.startsWith("_")) : [];
  cache = files
    .map(loadArticle)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
  return cache;
}

export function getArticle(slug: string): Article | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

export function getArticlesByTopic(topic: TopicSlug): Article[] {
  return getAllArticles().filter((a) => a.topic === topic);
}

/** Same topic first, then by shared tags, then newest. */
export function relatedArticles(article: Article, all: Article[], limit = 3): Article[] {
  const score = (a: Article) =>
    (a.topic === article.topic ? 10 : 0) + a.tags.filter((t) => article.tags.includes(t)).length;
  return all
    .filter((a) => a.slug !== article.slug)
    .map((a) => ({ a, s: score(a) }))
    .sort((x, y) => y.s - x.s || y.a.publishedAt.localeCompare(x.a.publishedAt))
    .slice(0, limit)
    .map(({ a }) => a);
}

/** The most recent other article that has a video. */
export function nextVideo(article: Article, all: Article[]): Article | undefined {
  return all.find((a) => a.slug !== article.slug && a.youtubeId);
}
