export const dynamic = "force-static";
import { buildRss } from "@/lib/feeds";
import { indexableArticles } from "@/lib/indexing";

// Prerendered at build time (no request data is read).
export function GET() {
  return new Response(buildRss(indexableArticles()), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
