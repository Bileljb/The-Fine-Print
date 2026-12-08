import { cn } from "@/lib/cn";

type FaqItem = { q: string; a: string };

/** Visible FAQ (Phase 4 also emits it as FAQPage structured data). */
export function Faq({ items, className }: { items: FaqItem[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="faq-heading" className={cn("my-10", className)}>
      <h2 id="faq-heading" className="text-2xl font-bold text-ink">
        Frequently asked questions
      </h2>
      <dl className="mt-4 divide-y divide-border rounded-card border border-border bg-surface">
        {items.map((item) => (
          <div key={item.q} className="p-5">
            <dt className="font-semibold text-ink">{item.q}</dt>
            <dd className="mt-1 text-ink">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
