import type { Source } from "@/lib/content/schema";

/** Numbered sources; <Footnote n={N} /> in the body links to #source-N. */
export function SourcesList({ sources }: { sources: Source[] }) {
  return (
    <section aria-labelledby="sources-heading" className="my-10">
      <h2 id="sources-heading" className="text-2xl font-bold text-ink">
        Sources
      </h2>
      <ol className="mt-4 space-y-2 rounded-card bg-sky p-5 text-base">
        {sources.map((s, i) => (
          <li key={s.url + i} id={`source-${i + 1}`} className="flex scroll-mt-24 gap-3">
            <span className="font-semibold text-navy tabular">{i + 1}.</span>
            <span>
              <a href={s.url} target="_blank" rel="noopener" className="break-words">
                {s.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              <span className="text-muted">({s.year})</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
