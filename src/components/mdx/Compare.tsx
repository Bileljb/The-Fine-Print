import { Minus, Plus } from "lucide-react";

/** Two-column "what you think vs what you pay" comparison. */
export function Compare({
  think,
  pay,
  thinkTitle = "What you think",
  payTitle = "What you actually pay",
}: {
  think: React.ReactNode;
  pay: React.ReactNode;
  thinkTitle?: string;
  payTitle?: string;
}) {
  return (
    <div className="my-8 grid gap-3 sm:grid-cols-2">
      <div className="rounded-card border border-border bg-surface p-5">
        <p className="flex items-center gap-2 font-hand text-xl text-money">
          <Plus aria-hidden className="size-5" />
          {thinkTitle}
        </p>
        <div className="mt-2 text-ink">{think}</div>
      </div>
      <div className="rounded-card border border-alert/40 bg-surface p-5">
        <p className="flex items-center gap-2 font-hand text-xl text-alert">
          <Minus aria-hidden className="size-5" />
          {payTitle}
        </p>
        <div className="mt-2 text-ink">{pay}</div>
      </div>
    </div>
  );
}
