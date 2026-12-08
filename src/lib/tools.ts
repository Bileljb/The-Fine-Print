/** Tool registry. Phase 5 adds the calculators themselves and /content/tools metadata. */
export const tools = [
  { id: "credit-card-payoff", name: "Credit Card Payoff Calculator", blurb: "Minimum payment vs fixed payment." },
  { id: "savings-yield", name: "Savings Yield Calculator", blurb: "Your rate vs a high-yield rate." },
  { id: "subscription-audit", name: "Subscription Audit Tool", blurb: "Add up what your subscriptions cost." },
  { id: "bnpl-planner", name: "BNPL Payment Planner", blurb: "See every pay-in-4 payment on one calendar." },
] as const;

export type ToolId = (typeof tools)[number]["id"];

export function getTool(id: string) {
  return tools.find((t) => t.id === id);
}
