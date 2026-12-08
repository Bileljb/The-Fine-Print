"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { SearchResults } from "./SearchResults";
import { useSearch } from "./useSearch";

/** Full search page. Reads ?q= and keeps it in the URL as you type (without navigating). */
export function SearchPageClient() {
  const initial = useSearchParams().get("q") ?? "";
  return <SearchBox initial={initial} />;
}

export function SearchBox({ initial = "" }: { initial?: string }) {
  const [query, setQuery] = useState(initial);
  const state = useSearch(query);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", url);
  }, [query]);

  return (
    <div className="mt-8 max-w-2xl">
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="search-page-q" className="block font-semibold text-ink">
          Search articles, calculators and money terms
        </label>
        <div className="mt-2 flex items-center rounded-lg border-2 border-border bg-surface focus-within:border-navy">
          <Search aria-hidden className="ml-3 size-5 text-muted" />
          <input
            id="search-page-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            className="min-h-12 w-full bg-transparent px-3 text-ink outline-none"
          />
        </div>
      </form>
      <div className="mt-5">
        <SearchResults query={query} state={state} />
      </div>
    </div>
  );
}
