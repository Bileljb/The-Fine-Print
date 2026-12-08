import { ChevronDown } from "lucide-react";
import type { Heading } from "@/lib/content/markdown";
import { cn } from "@/lib/cn";

function TocList({ headings }: { headings: Heading[] }) {
  return (
    <ol className="space-y-1.5 text-base">
      {headings.map((h) => (
        <li key={h.id} className={cn(h.depth === 3 && "pl-4 text-sm")}>
          <a href={`#${h.id}`} className="text-ink no-underline hover:text-navy hover:underline">
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** "mobile": collapsible, no JavaScript needed. "desktop": sticky sidebar. */
export function TableOfContents({ headings, variant }: { headings: Heading[]; variant: "mobile" | "desktop" }) {
  if (headings.length < 2) return null;
  if (variant === "mobile") {
    return (
      <details className="group my-6 rounded-card border border-border bg-surface lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
          In this article
          <ChevronDown aria-hidden className="size-5 transition-transform group-open:rotate-180" />
        </summary>
        <nav aria-label="Table of contents" className="px-4 pb-4">
          <TocList headings={headings} />
        </nav>
      </details>
    );
  }
  return (
    <nav aria-label="Table of contents" className="sticky top-24">
      <p className="mb-3 font-hand text-xl text-navy">In this article</p>
      <TocList headings={headings} />
    </nav>
  );
}
