import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchBox, SearchPageClient } from "@/components/search/SearchPageClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Mark } from "@/components/ui/Mark";
import { buildMetadata } from "@/lib/seo";

// Search results pages are never indexed (spec §5.2).
export const metadata: Metadata = buildMetadata({
  title: "Search",
  description:
    "Search every article, free calculator and money term on The Fine Print, from overdraft fees and APR to buy now, pay later plans and subscription traps.",
  path: "/search",
  noindex: true,
});

export default function SearchPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Search" }]} />
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        <Mark>Search</Mark>
      </h1>
      <Suspense fallback={<SearchBox />}>
        <SearchPageClient />
      </Suspense>
    </Container>
  );
}
