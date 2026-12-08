// Shared by next.config.ts (auto-linking), the glossary loader and tests,
// so only relative imports and npm packages here (no "@/" alias).
import fs from "node:fs";
import path from "node:path";
import { splitFrontmatter } from "./content/frontmatter";

export type LinkPattern = {
  slug: string;
  /** Shown as the link's tooltip. */
  title: string;
  /** RegExp source and flags (plain strings, so they can be passed to a remark plugin by Turbopack). */
  source: string;
  flags: string;
};

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** "APR", "APRs", "FDIC", "HYSA": all caps, matched case-sensitively so "apr" in a word never matches. */
export function isAcronym(phrase: string): boolean {
  return /^[A-Z][A-Z0-9]+s?$/.test(phrase);
}

/**
 * Regexes for one glossary term: whole words only (not inside a longer word or hyphenated
 * word), longest phrase first. Acronyms are case-sensitive; everything else isn't.
 */
export function termPatterns(term: {
  slug: string;
  term: string;
  aliases: string[];
  definition: string;
}): LinkPattern[] {
  const phrases = [...new Set([term.term, ...term.aliases])].sort((a, b) => b.length - a.length);
  const groups: [string[], string][] = [
    [phrases.filter(isAcronym), "g"],
    [phrases.filter((p) => !isAcronym(p)), "gi"],
  ];
  return groups
    .filter(([list]) => list.length > 0)
    .map(([list, flags]) => ({
      slug: term.slug,
      title: term.definition,
      source: `(?<![\\w-])(?:${list.map(escapeRegExp).join("|")})(?![\\w-])`,
      flags,
    }));
}

/** Reads content/glossary/*.mdx frontmatter (validated properly by lib/content/glossary.ts at build). */
export function loadLinkPatterns(root = process.cwd()): LinkPattern[] {
  const dir = path.join(root, "content", "glossary");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .flatMap((f) => {
      const data = splitFrontmatter(fs.readFileSync(path.join(dir, f), "utf8")).data as {
        slug: string;
        term: string;
        aliases?: string[];
        definition: string;
      };
      return termPatterns({ ...data, aliases: data.aliases ?? [] });
    });
}
