import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { tools } from "@/lib/tools";
import { toolPageSchema, type ToolPage } from "./schema";

const TOOLS_DIR = path.join(process.cwd(), "content", "tools");

/** Landing-page content for a tool. Every tool in src/lib/tools.ts must have a valid JSON file. */
export function getToolPage(id: string): ToolPage {
  const file = path.join(TOOLS_DIR, `${id}.json`);
  if (!fs.existsSync(file)) throw new Error(`Missing content/tools/${id}.json`);
  const parsed = toolPageSchema.safeParse(JSON.parse(fs.readFileSync(file, "utf8")));
  if (!parsed.success) throw new Error(`Invalid content/tools/${id}.json:\n${z.prettifyError(parsed.error)}`);
  if (parsed.data.id !== id) throw new Error(`content/tools/${id}.json: id must be "${id}"`);
  return parsed.data;
}

export function getAllToolPages(): ToolPage[] {
  return tools.map((t) => getToolPage(t.id));
}
