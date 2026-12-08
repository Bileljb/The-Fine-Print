export const dynamic = "force-static";
import { buildLlmsTxt } from "@/lib/feeds";
import { indexableArticles, indexableTopics } from "@/lib/indexing";
import { tools } from "@/lib/tools";
import { getTopic } from "@/lib/topics";

// Prerendered at build time (no request data is read).
export function GET() {
  const body = buildLlmsTxt({
    articles: indexableArticles(),
    tools,
    topics: indexableTopics().map(getTopic),
  });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
