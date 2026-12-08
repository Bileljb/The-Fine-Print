import { Check } from "lucide-react";

export function KeyTakeaways({ items }: { items: string[] }) {
  return (
    <section aria-labelledby="takeaways-heading" className="my-8 rounded-card bg-sky p-5 sm:p-6">
      <h2 id="takeaways-heading" className="font-hand text-2xl text-navy">
        Key takeaways
      </h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-ink">
            <Check aria-hidden className="mt-1 size-5 shrink-0 text-navy" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
