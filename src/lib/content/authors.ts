import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { authorSchema, type Author } from "./schema";

const AUTHORS_DIR = path.join(process.cwd(), "content", "authors");

let cache: Map<string, Author> | null = null;

function loadAuthors(): Map<string, Author> {
  const map = new Map<string, Author>();
  if (!fs.existsSync(AUTHORS_DIR)) return map;
  for (const file of fs.readdirSync(AUTHORS_DIR).filter((f) => f.endsWith(".json"))) {
    const parsed = authorSchema.safeParse(JSON.parse(fs.readFileSync(path.join(AUTHORS_DIR, file), "utf8")));
    if (!parsed.success) {
      throw new Error(`Invalid author content/authors/${file}:\n${z.prettifyError(parsed.error)}`);
    }
    if (`${parsed.data.key}.json` !== file) throw new Error(`Author key "${parsed.data.key}" must match ${file}`);
    map.set(parsed.data.key, parsed.data);
  }
  return map;
}

function authors(): Map<string, Author> {
  if (!cache || process.env.NODE_ENV !== "production") cache = loadAuthors();
  return cache;
}

export function getAuthor(key: string): Author | undefined {
  return authors().get(key);
}

export function getAllAuthors(): Author[] {
  return [...authors().values()];
}
