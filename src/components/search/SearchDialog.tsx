"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { SearchResults } from "./SearchResults";
import { useSearch } from "./useSearch";

/**
 * Header search: a button (and Ctrl/⌘+K) opening a native <dialog>, which provides the
 * focus trap, Escape to close and focus return. Enter opens the full /search page.
 */
export function SearchDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const state = useSearch(query, open);
  const router = useRouter();
  const titleId = useId();

  function show() {
    dialogRef.current?.showModal();
    setOpen(true);
    inputRef.current?.focus();
  }
  function hide() {
    dialogRef.current?.close();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialogRef.current?.open) hide();
        else show();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        className="inline-flex size-11 items-center justify-center gap-2 rounded-lg text-ink hover:bg-sky md:w-auto md:px-3"
      >
        <Search aria-hidden className="size-5" />
        <span className="sr-only md:not-sr-only md:text-base md:font-medium">Search</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        // Click on the backdrop (the dialog element itself, outside the panel) closes it.
        onClick={(e) => e.target === dialogRef.current && hide()}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/50 sm:mx-auto sm:mt-[10vh] sm:h-auto sm:max-h-[80vh] sm:max-w-xl"
      >
        <div className="flex h-full flex-col bg-paper p-4 sm:h-auto sm:max-h-[80vh] sm:rounded-card sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="font-hand text-2xl text-navy">
              Search The Fine Print
            </h2>
            <button
              type="button"
              onClick={hide}
              className="inline-flex size-11 items-center justify-center rounded-lg text-ink hover:bg-sky"
            >
              <X aria-hidden className="size-5" />
              <span className="sr-only">Close search</span>
            </button>
          </div>
          <form
            role="search"
            className="mt-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim().length < 2) return;
              hide();
              router.push(`/search?q=${encodeURIComponent(query.trim())}`);
            }}
          >
            <label htmlFor={`${titleId}-q`} className="sr-only">
              Search articles, calculators and money terms
            </label>
            <div className="flex items-center rounded-lg border-2 border-border bg-surface focus-within:border-navy">
              <Search aria-hidden className="ml-3 size-5 text-muted" />
              <input
                ref={inputRef}
                id={`${titleId}-q`}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                // In a search input, Chrome spends the first Escape clearing the text; close instead.
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    hide();
                  }
                }}
                placeholder="Try “APR” or “overdraft”"
                autoComplete="off"
                className="min-h-12 w-full bg-transparent px-3 text-ink outline-none"
              />
            </div>
          </form>
          <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
            <SearchResults query={query} state={state} onNavigate={hide} />
          </div>
        </div>
      </dialog>
    </>
  );
}
