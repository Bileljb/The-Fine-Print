import YAML from "yaml";

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/** Splits an MDX file into its YAML frontmatter and body. */
export function splitFrontmatter(raw: string): { data: unknown; body: string } {
  const m = FRONTMATTER.exec(raw);
  if (!m) return { data: {}, body: raw };
  return { data: YAML.parse(m[1]) ?? {}, body: raw.slice(m[0].length) };
}
