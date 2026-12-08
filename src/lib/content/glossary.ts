import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { termPatterns } from "@/lib/glossary-patterns";
import { splitFrontmatter } from "./frontmatter";
import { glossaryTermSchema, type GlossaryTerm } from "./schema";

const GLOSSARY_DIR = path.join(process.cwd(), "content", "glossary");
const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

function load(): GlossaryTerm[] {
  if (!fs.existsSync(GLOSSARY_DIR)) return [];
  const terms = fs
    .readdirSync(GLOSSARY_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const parsed = glossaryTermSchema.safeParse(
        splitFrontmatter(fs.readFileSync(path.join(GLOSSARY_DIR, file), "utf8")).data,
      );
      if (!parsed.success) {
        throw new Error(`Invalid glossary term content/glossary/${file}:\n${z.prettifyError(parsed.error)}`);
      }
      if (`${parsed.data.slug}.mdx` !== file)
        throw new Error(`content/glossary/${file}: slug must match the file name`);
      return parsed.data;
    });

  const slugs = new Set(terms.map((t) => t.slug));
  const owner = new Map<string, string>();
  for (const t of terms) {
    for (const r of t.related) {
      if (!slugs.has(r)) throw new Error(`content/glossary/${t.slug}.mdx: related term "${r}" doesn't exist`);
    }
    // One phrase can only link to one term.
    for (const phrase of [t.term, ...t.aliases].map((p) => p.toLowerCase())) {
      const other = owner.get(phrase);
      if (other && other !== t.slug)
        throw new Error(`Glossary phrase "${phrase}" is used by both ${other} and ${t.slug}`);
      owner.set(phrase, t.slug);
    }
  }
  return terms.sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
}

let cache: GlossaryTerm[] | null = null;

/** All terms, A–Z. Cached in production; re-read in dev. */
export function getAllTerms(): GlossaryTerm[] {
  if (!cache || process.env.NODE_ENV !== "production") cache = load();
  return cache;
}

export function getTerm(slug: string): GlossaryTerm | undefined {
  return getAllTerms().find((t) => t.slug === slug);
}

/** Slugs of articles whose text mentions the term (same matching rules as the auto-links). */
export function articlesMentioning(term: GlossaryTerm): string[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const regexes = termPatterns(term).map((p) => new RegExp(p.source, p.flags.replace("g", "")));
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .filter((f) => {
      const { body } = splitFrontmatter(fs.readFileSync(path.join(ARTICLES_DIR, f), "utf8"));
      return regexes.some((r) => r.test(body));
    })
    .map((f) => f.replace(/\.mdx$/, ""));
}

/** Terms grouped by first letter, for the A–Z index. */
export function termsByLetter(terms: GlossaryTerm[]): [string, GlossaryTerm[]][] {
  const groups = new Map<string, GlossaryTerm[]>();
  for (const t of terms) {
    const letter = /[a-z]/i.test(t.term[0]) ? t.term[0].toUpperCase() : "#";
    groups.set(letter, [...(groups.get(letter) ?? []), t]);
  }
  return [...groups.entries()];
}
