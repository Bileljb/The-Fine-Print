"use client";

import Link from "next/link";
import { BookOpen, Calculator, FileText, FolderOpen, Info } from "lucide-react";
import type { SearchEntry, SearchType } from "@/lib/search-index";
import type { SearchState } from "./useSearch";

const TYPE: Record<SearchType, { label: string; icon: React.ReactNode }> = {
  article: { label: "Article", icon: <FileText aria-hidden className="size-4" /> },
  tool: { label: "Calculator", icon: <Calculator aria-hidden className="size-4" /> },
  term: { label: "Glossary", icon: <BookOpen aria-hidden className="size-4" /> },
  topic: { label: "Topic", icon: <FolderOpen aria-hidden className="size-4" /> },
  page: { label: "Page", icon: <Info aria-hidden className="size-4" /> },
};

function statusText(query: string, { status, results }: SearchState): string {
  if (status === "error") return "Search couldn't load. Check your connection and try again.";
  if (query.trim().length < 2) return "Type at least 2 letters to search articles, calculators and money terms.";
  if (status !== "ready") return "Loading search…";
  if (results.length === 0) return `No results for “${query.trim()}”. Try a simpler word, like “fees” or “APR”.`;
  return `${results.length}${results.length === 20 ? "+" : ""} ${results.length === 1 ? "result" : "results"} for “${query.trim()}”`;
}

/** Status line (announced politely) plus the list of results. */
export function SearchResults({
  query,
  state,
  onNavigate,
}: {
  query: string;
  state: SearchState;
  onNavigate?: () => void;
}) {
  return (
    <div>
      <p aria-live="polite" className="text-sm text-muted">
        {statusText(query, state)}
      </p>
      {state.results.length > 0 && (
        <ul className="mt-3 space-y-2">
          {state.results.map((r: SearchEntry) => (
            <li key={r.url}>
              <Link
                href={r.url}
                onClick={onNavigate}
                className="block rounded-lg border border-border bg-surface p-3 no-underline hover:border-navy focus-visible:border-navy"
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
                  {TYPE[r.type].icon}
                  {TYPE[r.type].label}
                </span>
                <span className="mt-0.5 block font-bold text-ink">{r.title}</span>
                <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{r.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
