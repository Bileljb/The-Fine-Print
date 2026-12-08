/**
 * Savings growth. Assumptions (shown to the reader): rates are APY and stay fixed,
 * interest compounds monthly at the rate equivalent to that APY, deposits land at
 * the end of each month, no taxes or fees.
 */

/** Monthly rate equivalent to an APY: (1 + APY)^(1/12) − 1. */
export function monthlyRateFromApy(apyPercent: number): number {
  return Math.pow(1 + apyPercent / 100, 1 / 12) - 1;
}

/** Balance after `months`: P(1+r)^n + D((1+r)^n − 1)/r, or P + D·n at 0%. */
export function futureValue(principal: number, monthlyDeposit: number, apyPercent: number, months: number): number {
  const r = monthlyRateFromApy(apyPercent);
  if (r === 0) return principal + monthlyDeposit * months;
  const growth = Math.pow(1 + r, months);
  return principal * growth + (monthlyDeposit * (growth - 1)) / r;
}

export type YieldRow = {
  years: number;
  yours: number;
  highYield: number;
  /** Extra earned with the high-yield rate (negative if your rate is higher). */
  difference: number;
  contributed: number;
};

export const HORIZONS = [1, 5, 10] as const;

export function compareYields(
  principal: number,
  monthlyDeposit: number,
  yourApy: number,
  highYieldApy: number,
): YieldRow[] {
  return HORIZONS.map((years) => {
    const months = years * 12;
    const yours = futureValue(principal, monthlyDeposit, yourApy, months);
    const highYield = futureValue(principal, monthlyDeposit, highYieldApy, months);
    return {
      years,
      yours,
      highYield,
      difference: highYield - yours,
      contributed: principal + monthlyDeposit * months,
    };
  });
}
