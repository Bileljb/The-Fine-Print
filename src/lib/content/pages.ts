import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { getArticle } from "./articles";
import { splitFrontmatter } from "./frontmatter";
import { buildMetadata } from "@/lib/seo";
import { correctionSchema, pageFrontmatterSchema, type Correction, type PageFrontmatter } from "./schema";

const PAGES_DIR = path.join(process.cwd(), "content", "pages");
const CORRECTIONS_FILE = path.join(process.cwd(), "content", "corrections.json");

/** Frontmatter of content/pages/{slug}.mdx. Throws (failing the build) if missing or invalid. */
export function getPage(slug: string): PageFrontmatter {
  const file = path.join(PAGES_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) throw new Error(`Missing page content/pages/${slug}.mdx`);
  const { data } = splitFrontmatter(fs.readFileSync(file, "utf8"));
  const parsed = pageFrontmatterSchema.safeParse(data);
  if (!parsed.success) throw new Error(`Invalid page content/pages/${slug}.mdx:\n${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

/** Public corrections log, newest first. Each entry must point to a real article. */
export function getCorrections(): Correction[] {
  if (!fs.existsSync(CORRECTIONS_FILE)) return [];
  const parsed = z.array(correctionSchema).safeParse(JSON.parse(fs.readFileSync(CORRECTIONS_FILE, "utf8")));
  if (!parsed.success) throw new Error(`Invalid content/corrections.json:\n${z.prettifyError(parsed.error)}`);
  for (const c of parsed.data) {
    if (!getArticle(c.article)) throw new Error(`content/corrections.json: unknown article "${c.article}"`);
  }
  return [...parsed.data].sort((a, b) => b.date.localeCompare(a.date));
}

/** Title, description and robots for a content/pages route. */
export function pageMetadata(slug: string): Metadata {
  const page = getPage(slug);
  return buildMetadata({
    title: page.title,
    description: page.description,
    path: `/${slug}`,
    noindex: page.placeholder,
  });
}
