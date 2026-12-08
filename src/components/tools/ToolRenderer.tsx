"use client";

import { useSearchParams } from "next/navigation";
import { BnplPlanner } from "./BnplPlanner";
import { CreditCardPayoff } from "./CreditCardPayoff";
import { SavingsYield } from "./SavingsYield";
import { SubscriptionAudit } from "./SubscriptionAudit";

type RenderProps = {
  id: string;
  /** Raw string inputs (from the URL on tool pages). Each tool parses and validates its own. */
  initial?: Record<string, string>;
  syncWithUrl?: boolean;
  formulaOpen?: boolean;
  headingLevel?: "h2" | "h3";
};

/** Renders a calculator by its id from src/lib/tools.ts. */
export function ToolById({ id, ...props }: RenderProps) {
  switch (id) {
    case "credit-card-payoff":
      return <CreditCardPayoff {...props} />;
    case "savings-yield":
      return <SavingsYield {...props} />;
    case "subscription-audit":
      return <SubscriptionAudit {...props} />;
    case "bnpl-planner":
      return <BnplPlanner {...props} />;
    default:
      return null;
  }
}

/**
 * Tool page version: starts from the URL's query (?balance=5000&apr=20) and keeps the URL
 * in sync, so "Copy link" and the address bar always reproduce the numbers on screen.
 * Must sit inside <Suspense>; the fallback renders the same tool with its defaults.
 */
export function ToolFromUrl({ id }: { id: string }) {
  const searchParams = useSearchParams();
  return <ToolById id={id} initial={Object.fromEntries(searchParams.entries())} syncWithUrl formulaOpen />;
}
