/** Subscription audit math. Weekly = 52 per year, monthly = 12, yearly = 1. */

export type Cycle = "weekly" | "monthly" | "yearly";

export type Subscription = {
  id: string;
  name: string;
  /** Price per billing cycle, in dollars. */
  price: number;
  cycle: Cycle;
  /** "Would you sign up for this today?" */
  keep: boolean;
};

const PER_YEAR: Record<Cycle, number> = { weekly: 52, monthly: 12, yearly: 1 };

export function yearlyCost(s: Pick<Subscription, "price" | "cycle">): number {
  return s.price * PER_YEAR[s.cycle];
}

export function monthlyCost(s: Pick<Subscription, "price" | "cycle">): number {
  return yearlyCost(s) / 12;
}

export type AuditTotals = {
  monthly: number;
  yearly: number;
  /** What you'd save by cancelling everything you wouldn't sign up for today. */
  savingsMonthly: number;
  savingsYearly: number;
  cancelCount: number;
};

export function auditTotals(subs: Subscription[]): AuditTotals {
  const yearly = subs.reduce((sum, s) => sum + yearlyCost(s), 0);
  const cancel = subs.filter((s) => !s.keep);
  const savingsYearly = cancel.reduce((sum, s) => sum + yearlyCost(s), 0);
  return {
    monthly: yearly / 12,
    yearly,
    savingsMonthly: savingsYearly / 12,
    savingsYearly,
    cancelCount: cancel.length,
  };
}

const CYCLE_CODE: Record<Cycle, string> = { weekly: "w", monthly: "m", yearly: "y" };
const CODE_CYCLE: Record<string, Cycle> = { w: "weekly", m: "monthly", y: "yearly" };

/**
 * Compact, URL-safe encoding for sharing a list: "Netflix~15.49~m~1|Gym~40~m~0".
 * Names are URI-encoded, plus "~" (which encodeURIComponent leaves alone), so separators inside names survive.
 */
export function encodeSubscriptions(subs: Subscription[]): string {
  return subs
    .map((s) =>
      [encodeURIComponent(s.name).replace(/~/g, "%7E"), String(s.price), CYCLE_CODE[s.cycle], s.keep ? "1" : "0"].join(
        "~",
      ),
    )
    .join("|");
}

/** Inverse of encodeSubscriptions. Malformed entries are skipped; at most 50 are read. */
export function decodeSubscriptions(value: string): Subscription[] {
  if (!value) return [];
  const out: Subscription[] = [];
  for (const [i, entry] of value.split("|").slice(0, 50).entries()) {
    const [rawName, rawPrice, code, keep] = entry.split("~");
    let name: string;
    try {
      name = decodeURIComponent(rawName ?? "").slice(0, 60);
    } catch {
      continue;
    }
    const price = rawPrice ? Number(rawPrice) : NaN; // Number("") would be 0
    const cycle = CODE_CYCLE[code ?? ""];
    if (!name || !Number.isFinite(price) || price < 0 || price > 100000 || !cycle) continue;
    out.push({ id: `s${i}`, name, price, cycle, keep: keep !== "0" });
  }
  return out;
}
