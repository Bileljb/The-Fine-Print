import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { getTool } from "@/lib/tools";
import type { TopicSlug } from "@/lib/topics";
import { splitFrontmatter } from "./frontmatter";
import { topicHubSchema, type TopicHub } from "./schema";

const TOPICS_DIR = path.join(process.cwd(), "content", "topics");

/** Hub content for a topic, or null if the topic has no content file yet. */
export function getTopicHub(slug: TopicSlug): TopicHub | null {
  const file = path.join(TOPICS_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const parsed = topicHubSchema.safeParse(splitFrontmatter(fs.readFileSync(file, "utf8")).data);
  if (!parsed.success) throw new Error(`Invalid content/topics/${slug}.mdx:\n${z.prettifyError(parsed.error)}`);
  for (const id of parsed.data.tools) {
    if (!getTool(id)) throw new Error(`content/topics/${slug}.mdx: tool "${id}" is not in src/lib/tools.ts`);
  }
  return parsed.data;
}
