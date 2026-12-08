import { Calculator } from "lucide-react";

/**
 * Our own calculation, shown step by step.
 *
 * <MathBreakdown title="Interest in month one" result="$83.33">
 *   <Step label="Monthly rate">20% ÷ 12 = 1.667%</Step>
 *   <Step label="Interest">$5,000 × 1.667% = $83.33</Step>
 * </MathBreakdown>
 */
export function MathBreakdown({
  title,
  result,
  resultLabel = "Result",
  children,
}: {
  title: string;
  result?: string;
  resultLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="my-8 rounded-card border border-dashed border-navy/40 bg-surface p-5">
      <p className="flex items-center gap-2 font-hand text-2xl text-navy">
        <Calculator aria-hidden className="size-5" />
        {title}
      </p>
      <ol className="mt-3 space-y-2">{children}</ol>
      {result && (
        <p className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-3">
          <span className="font-semibold text-ink">{resultLabel}</span>
          <span className="font-hand text-3xl text-navy tabular">{result}</span>
        </p>
      )}
    </section>
  );
}

export function Step({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-x-4 sm:grid-cols-[12rem_1fr]">
      <span className="text-muted">{label}</span>
      <span className="text-ink tabular">{children}</span>
    </li>
  );
}
