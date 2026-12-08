// Imported by next.config.ts, so only relative imports and npm packages here (no "@/" alias).
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const pathSchema = z.string().regex(/^\/[a-z0-9\-/]*$/, "a lowercase site path starting with /");

export const redirectSchema = z.object({
  source: pathSchema,
  destination: pathSchema,
  /** Defaults to permanent (308): published slugs should only ever move permanently. */
  permanent: z.boolean().default(true),
});

export type Redirect = z.infer<typeof redirectSchema>;

/**
 * Validates the redirect map. Rejects self-redirects, duplicate sources,
 * chains (A -> B -> C should be written as A -> C and B -> C) and loops.
 */
export function validateRedirects(input: unknown): Redirect[] {
  const parsed = z.array(redirectSchema).safeParse(input);
  if (!parsed.success) throw new Error(`Invalid content/redirects.json:\n${z.prettifyError(parsed.error)}`);
  const list = parsed.data;
  const sources = new Set<string>();
  for (const r of list) {
    if (r.source === r.destination) throw new Error(`Redirect ${r.source} points to itself`);
    if (sources.has(r.source)) throw new Error(`Redirect source ${r.source} is listed twice`);
    sources.add(r.source);
  }
  for (const r of list) {
    if (sources.has(r.destination)) {
      throw new Error(
        `Redirect chain: ${r.source} -> ${r.destination} is itself redirected. Point it at the final URL.`,
      );
    }
  }
  return list;
}

export function loadRedirects(root = process.cwd()): Redirect[] {
  const file = path.join(root, "content", "redirects.json");
  if (!fs.existsSync(file)) return [];
  return validateRedirects(JSON.parse(fs.readFileSync(file, "utf8")));
}
