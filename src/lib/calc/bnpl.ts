/**
 * Buy now, pay later schedules. Assumptions (shown to the reader): "pay in 4",
 * the first payment is due on the purchase date and the rest every 2 weeks,
 * no interest or fees, and any leftover cent goes on the first payment.
 */

export const INSTALLMENTS = 4;
export const INTERVAL_DAYS = 14;

export type Plan = {
  id: string;
  name: string;
  /** Purchase total in dollars. */
  total: number;
  /** Purchase date, "YYYY-MM-DD" (first payment due that day). */
  start: string;
};

export type Payment = { planId: string; planName: string; date: string; amountCents: number; number: number };

/** Adds days to a "YYYY-MM-DD" date in UTC, so time zones never shift the day. */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Splits a total into 4 payments in cents; the remainder cents go on the first payment. */
export function splitInstallments(totalCents: number): number[] {
  const base = Math.floor(totalCents / INSTALLMENTS);
  const remainder = totalCents - base * INSTALLMENTS;
  return Array.from({ length: INSTALLMENTS }, (_, i) => base + (i === 0 ? remainder : 0));
}

export function planPayments(plan: Plan): Payment[] {
  const amounts = splitInstallments(Math.round(plan.total * 100));
  return amounts.map((amountCents, i) => ({
    planId: plan.id,
    planName: plan.name,
    date: addDays(plan.start, i * INTERVAL_DAYS),
    amountCents,
    number: i + 1,
  }));
}

export type PaymentDay = { date: string; totalCents: number; payments: Payment[] };

/** All payments from every plan, grouped by due date (the "stacking" view), oldest first. */
export function paymentCalendar(plans: Plan[]): PaymentDay[] {
  const byDate = new Map<string, Payment[]>();
  for (const p of plans.flatMap(planPayments)) {
    byDate.set(p.date, [...(byDate.get(p.date) ?? []), p]);
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, payments]) => ({ date, payments, totalCents: payments.reduce((s, p) => s + p.amountCents, 0) }));
}

/** Total still to pay on or after `today` ("YYYY-MM-DD"); earlier payments count as paid. */
export function totalOwedCents(plans: Plan[], today: string): number {
  return plans
    .flatMap(planPayments)
    .filter((p) => p.date >= today)
    .reduce((s, p) => s + p.amountCents, 0);
}

/** The single most expensive due date, for the "stacking" warning. */
export function busiestDay(calendar: PaymentDay[]): PaymentDay | null {
  return calendar.reduce<PaymentDay | null>((max, d) => (!max || d.totalCents > max.totalCents ? d : max), null);
}
