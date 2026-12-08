"use client";

import { useEffect, useMemo, useState } from "react";
import type Fuse from "fuse.js";
import type { SearchEntry } from "@/lib/search-index";

export const MAX_RESULTS = 20;

/** Fuse.js and the index are fetched once, on first use, then shared by every search box. */
let enginePromise: Promise<Fuse<SearchEntry>> | null = null;

function loadEngine(): Promise<Fuse<SearchEntry>> {
  enginePromise ??= Promise.all([
    import("fuse.js").then((m) => m.default),
    fetch("/search-index.json").then((r) => {
      if (!r.ok) throw new Error(`search index: ${r.status}`);
      return r.json() as Promise<SearchEntry[]>;
    }),
  ])
    .then(
      ([FuseClass, entries]) =>
        new FuseClass(entries, {
          keys: [
            { name: "title", weight: 3 },
            { name: "keywords", weight: 1.5 },
            { name: "description", weight: 1 },
          ],
          threshold: 0.35,
          ignoreLocation: true,
          minMatchCharLength: 2,
        }),
    )
    .catch((e) => {
      enginePromise = null; // allow a retry next time
      throw e;
    });
  return enginePromise;
}

/**
 * Fuse ranks fuzzy relevance; people expect "APR" to show APR before "Penalty APR".
 * Stable re-rank: exact title, then title starting with the query, then the rest (Fuse order).
 */
export function rankTitleMatches(query: string, items: SearchEntry[]): SearchEntry[] {
  const q = query.trim().toLowerCase();
  const rank = (e: SearchEntry) => {
    const t = e.title.toLowerCase();
    if (t === q || t.startsWith(`${q} (`)) return 0;
    if (t.startsWith(q)) return 1;
    return 2;
  };
  return items
    .map((e, i) => ({ e, i, r: rank(e) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.e);
}

export type SearchState = { status: "idle" | "loading" | "ready" | "error"; results: SearchEntry[] };

/** Results for `query`. Loading starts when `enabled` becomes true (e.g. the dialog opens). */
export function useSearch(query: string, enabled = true): SearchState {
  const [engine, setEngine] = useState<Fuse<SearchEntry> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || engine) return;
    let cancelled = false;
    loadEngine().then(
      (e) => {
        if (!cancelled) setEngine(e);
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [enabled, engine]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!engine || q.length < 2) return [];
    return rankTitleMatches(
      q,
      engine.search(q, { limit: MAX_RESULTS }).map((r) => r.item),
    );
  }, [engine, query]);

  const status = engine ? "ready" : failed ? "error" : enabled ? "loading" : "idle";
  return { status, results };
}
