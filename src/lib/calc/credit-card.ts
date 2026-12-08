/**
 * Credit card payoff math. Works in whole cents so rounding matches a statement.
 * Assumptions (shown to the reader): fixed APR, interest compounded monthly at APR ÷ 12,
 * no new purchases, no fees.
 */

export const MAX_MONTHS = 1200; // 100 years: beyond this we report "never"

/** Minimum payment rule: 1% of the balance plus that month's interest, at least $35 (or the full balance). */
export const MIN_PAYMENT_PERCENT = 1;
export const MIN_PAYMENT_FLOOR_CENTS = 3500;

export type PayoffResult = {
  /** Months until paid off, or null if the payment never pays it off. */
  months: number | null;
  totalInterestCents: number;
  totalPaidCents: number;
  /** Balance at the start of each month, ending with 0 when paid off. */
  balances: number[];
  /** First month's payment, for display. */
  firstPaymentCents: number;
  firstInterestCents: number;
};

export function monthlyInterestCents(balanceCents: number, aprPercent: number): number {
  return Math.round((balanceCents * aprPercent) / 100 / 12);
}

/** The minimum payment due on a balance under our assumed issuer rule. */
export function minimumPaymentCents(balanceCents: number, aprPercent: number): number {
  const interest = monthlyInterestCents(balanceCents, aprPercent);
  const rule = Math.round((balanceCents * MIN_PAYMENT_PERCENT) / 100) + interest;
  return Math.min(balanceCents + interest, Math.max(rule, MIN_PAYMENT_FLOOR_CENTS));
}

type Strategy = { kind: "minimum" } | { kind: "fixed"; paymentCents: number };

/** Month-by-month simulation until the balance reaches zero (or MAX_MONTHS). */
export function simulatePayoff(balanceCents: number, aprPercent: number, strategy: Strategy): PayoffResult {
  const balances = [balanceCents];
  let balance = balanceCents;
  let totalInterest = 0;
  let totalPaid = 0;
  let firstPayment = 0;
  let firstInterest = 0;

  for (let month = 1; balance > 0; month++) {
    if (month > MAX_MONTHS) {
      return {
        months: null,
        totalInterestCents: totalInterest,
        totalPaidCents: totalPaid,
        balances,
        firstPaymentCents: firstPayment,
        firstInterestCents: firstInterest,
      };
    }
    const interest = monthlyInterestCents(balance, aprPercent);
    const due = balance + interest;
    const planned = strategy.kind === "minimum" ? minimumPaymentCents(balance, aprPercent) : strategy.paymentCents;
    const payment = Math.min(planned, due);

    // A fixed payment that doesn't cover the interest can never pay the card off.
    if (strategy.kind === "fixed" && payment <= interest && payment < due) {
      return {
        months: null,
        totalInterestCents: 0,
        totalPaidCents: 0,
        balances: [balanceCents],
        firstPaymentCents: payment,
        firstInterestCents: interest,
      };
    }
    if (month === 1) {
      firstPayment = payment;
      firstInterest = interest;
    }
    totalInterest += interest;
    totalPaid += payment;
    balance = due - payment;
    balances.push(balance);
  }

  return {
    months: balances.length - 1,
    totalInterestCents: totalInterest,
    totalPaidCents: totalPaid,
    balances,
    firstPaymentCents: firstPayment,
    firstInterestCents: firstInterest,
  };
}
