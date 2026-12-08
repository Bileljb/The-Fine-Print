import { cn } from "@/lib/cn";

type StatProps = {
  value: string;
  label: string;
  /** Short source name shown inline, e.g. "NCLC". */
  source?: string;
  sourceUrl?: string;
  /** Color meaning: "cost" (red) or "save" (green). Always paired with the label, never color alone. */
  tone?: "neutral" | "cost" | "save";
  className?: string;
};

const toneClass = { neutral: "text-navy", cost: "text-alert", save: "text-money" } as const;

/** A big number with its label and an inline source. */
export function Stat({ value, label, source, sourceUrl, tone = "neutral", className }: StatProps) {
  return (
    <figure className={cn("my-6 rounded-card border border-border bg-surface p-5 text-center", className)}>
      <p className={cn("font-hand text-5xl leading-none tabular sm:text-6xl", toneClass[tone])}>{value}</p>
      <figcaption className="mt-2 text-base text-ink">
        {label}
        {source && (
          <span className="mt-1 block text-sm text-muted">
            Source:{" "}
            {sourceUrl ? (
              <a href={sourceUrl} rel="noopener" target="_blank" className="text-muted">
                {source}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              source
            )}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
