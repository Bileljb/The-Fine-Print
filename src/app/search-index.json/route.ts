import { buildSearchIndex } from "@/lib/search-index";

// Prerendered at build time; fetched by the search UI only when someone opens it.
export function GET() {
  return Response.json(buildSearchIndex());
}
