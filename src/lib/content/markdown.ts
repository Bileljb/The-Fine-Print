import GithubSlugger from "github-slugger";

export type Heading = { depth: 2 | 3; text: string; id: string };

const FENCE = /^(```|~~~)/;

/** Turns inline markdown/JSX into the plain text a reader sees. */
export function toPlainText(md: string): string {
  return md
    .replace(/<[^>]+>/g, "") // JSX / HTML tags (content between them is kept)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links
    .replace(/`([^`]*)`/g, "$1")
    .replace(/(\*\*|__|\*|_|~~)(.+?)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
}

/** Yields body lines that are outside fenced code blocks. */
function* proseLines(body: string) {
  let inFence = false;
  for (const line of body.split(/\r?\n/)) {
    if (FENCE.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) yield line;
  }
}

/**
 * H2/H3 headings with the same ids rehype-slug gives them
 * (both use github-slugger, including the "-1" suffix for duplicates).
 */
export function extractHeadings(body: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  for (const line of proseLines(body)) {
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = toPlainText(m[2]);
    const id = slugger.slug(text); // every heading level consumes a slug, as in rehype-slug
    const depth = m[1].length;
    if (depth === 2 || depth === 3) headings.push({ depth, text, id });
  }
  return headings;
}

export const WORDS_PER_MINUTE = 225;

export function countWords(body: string): number {
  let count = 0;
  for (const line of proseLines(body)) {
    if (/^\s*(import|export)\s/.test(line)) continue;
    const text = toPlainText(line).replace(/[{}=]/g, " ");
    count += text.split(/\s+/).filter((w) => /[A-Za-z0-9$%]/.test(w)).length;
  }
  return count;
}

/** Whole minutes, at least 1. */
export function readingMinutes(body: string): number {
  return Math.max(1, Math.ceil(countWords(body) / WORDS_PER_MINUTE));
}

/** Source numbers referenced as <Footnote n={N} /> in the body. */
export function footnoteRefs(body: string): number[] {
  return [...body.matchAll(/<Footnote\s+n=\{\s*(\d+)\s*\}/g)].map((m) => Number(m[1]));
}

/** Lowercase words only, so "Buy now, pay later" matches "buy now pay later". */
export function normalizeForMatch(text: string): string {
  return toPlainText(text)
    .toLowerCase()
    .replace(/[^a-z0-9$%]+/g, " ")
    .trim();
}

/** First paragraph of prose (skips headings, components, lists and imports). */
export function firstParagraph(body: string): string {
  const paragraphs = body.split(/\r?\n\s*\r?\n/).map((p) => p.trim());
  return paragraphs.find((p) => p && !/^(#|<|[-*+]\s|\d+\.\s|import |export |!\[)/.test(p)) ?? "";
}

/**
 * Where an article's target keyword is missing, per spec §5.5: title (H1) or SEO title,
 * meta description, URL slug, first paragraph and at least one H2.
 */
export function keywordIssues(a: {
  keyword: string;
  title: string;
  seoTitle: string;
  description: string;
  slug: string;
  body: string;
}): string[] {
  const kw = normalizeForMatch(a.keyword);
  const has = (text: string) => normalizeForMatch(text).includes(kw);
  const issues: string[] = [];
  if (!has(a.title) && !has(a.seoTitle)) issues.push("title / seoTitle");
  if (!has(a.description)) issues.push("description");
  const slugWords = new Set(a.slug.split("-"));
  if (!kw.split(" ").every((w) => w.length < 3 || slugWords.has(w))) issues.push("slug");
  if (!has(firstParagraph(a.body))) issues.push("first paragraph");
  if (!extractHeadings(a.body).some((h) => h.depth === 2 && has(h.text))) issues.push("an H2 heading");
  return issues;
}

export type BodyImage = { src: string; alt: string };

/** Every Markdown image in an article body: ![alt](src "caption"). */
export function extractImages(body: string): BodyImage[] {
  return [...body.matchAll(/!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g)].map((m) => ({
    alt: m[1].trim(),
    src: m[2],
  }));
}
