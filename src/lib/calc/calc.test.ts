import { describe, expect, it } from "vitest";
import { addDays, busiestDay, paymentCalendar, planPayments, splitInstallments, totalOwedCents } from "./bnpl";
import { MAX_MONTHS, minimumPaymentCents, monthlyInterestCents, simulatePayoff } from "./credit-card";
import { compareYields, futureValue, monthlyRateFromApy } from "./savings";
import {
  auditTotals,
  decodeSubscriptions,
  encodeSubscriptions,
  monthlyCost,
  yearlyCost,
  type Subscription,
} from "./subscriptions";

describe("credit card payoff", () => {
  it("charges APR ÷ 12 per month, in cents", () => {
    expect(monthlyInterestCents(500_000, 24)).toBe(10_000); // $5,000 at 24% -> $100
  });

  it("uses 1% + interest for the minimum, with a $35 floor, never above what's owed", () => {
    expect(minimumPaymentCents(500_000, 24)).toBe(15_000); // $50 + $100
    expect(minimumPaymentCents(100_000, 24)).toBe(3_500); // $10 + $20 = $30 -> floor $35
    expect(minimumPaymentCents(2_000, 24)).toBe(2_040); // $20 balance: pay it all, plus $0.40 interest
  });

  it("matches the amortization formula for a fixed payment", () => {
    // $1,000 at 12% paying $100: n = -ln(1 - 0.01·1000/100) / ln(1.01) ≈ 10.59 -> 11 payments
    const r = simulatePayoff(100_000, 12, { kind: "fixed", paymentCents: 10_000 });
    expect(r.months).toBe(11);
    expect(r.totalInterestCents).toBeGreaterThan(5_800);
    expect(r.totalInterestCents).toBeLessThan(6_000);
    expect(r.totalPaidCents).toBe(100_000 + r.totalInterestCents);
    expect(r.balances).toHaveLength(12);
    expect(r.balances.at(-1)).toBe(0);
  });

  it("handles 0% APR exactly", () => {
    const r = simulatePayoff(100_000, 0, { kind: "fixed", paymentCents: 30_000 });
    expect(r.months).toBe(4); // 300 + 300 + 300 + 100
    expect(r.totalInterestCents).toBe(0);
    expect(r.totalPaidCents).toBe(100_000);
  });

  it.each([
    ["equals", 10_000],
    ["is below", 5_000],
  ])("never pays off when the payment %s the monthly interest", (_, paymentCents) => {
    const r = simulatePayoff(500_000, 24, { kind: "fixed", paymentCents });
    expect(r.months).toBeNull();
    expect(r.firstInterestCents).toBe(10_000);
  });

  it("pays a balance smaller than the payment in one month", () => {
    const r = simulatePayoff(5_000, 20, { kind: "fixed", paymentCents: 50_000 });
    expect(r.months).toBe(1);
    expect(r.totalPaidCents).toBe(5_000 + monthlyInterestCents(5_000, 20));
  });

  it("treats a zero balance as already paid", () => {
    const r = simulatePayoff(0, 24, { kind: "minimum" });
    expect(r).toMatchObject({ months: 0, totalInterestCents: 0, totalPaidCents: 0, balances: [0] });
  });

  it("always finishes on minimum payments, and costs more than a higher fixed payment", () => {
    const min = simulatePayoff(500_000, 24, { kind: "minimum" });
    const fixed = simulatePayoff(500_000, 24, { kind: "fixed", paymentCents: 25_000 });
    expect(min.months).not.toBeNull();
    expect(min.months!).toBeLessThan(MAX_MONTHS);
    expect(min.months!).toBeGreaterThan(fixed.months!);
    expect(min.totalInterestCents).toBeGreaterThan(fixed.totalInterestCents);
    // Each month's balance only goes down.
    expect(min.balances.every((b, i) => i === 0 || b < min.balances[i - 1])).toBe(true);
  });
});

describe("savings yield", () => {
  it("converts APY to the equivalent monthly rate", () => {
    expect(Math.pow(1 + monthlyRateFromApy(4), 12)).toBeCloseTo(1.04, 12);
  });

  it("grows a deposit by exactly the APY in a year", () => {
    expect(futureValue(10_000, 0, 4, 12)).toBeCloseTo(10_400, 6);
  });

  it("adds deposits with no growth at 0%", () => {
    expect(futureValue(1_000, 100, 0, 24)).toBe(3_400);
  });

  it("matches a month-by-month simulation with deposits", () => {
    const r = monthlyRateFromApy(5);
    let balance = 2_500;
    for (let m = 0; m < 60; m++) balance = balance * (1 + r) + 200;
    expect(futureValue(2_500, 200, 5, 60)).toBeCloseTo(balance, 6);
  });

  it("compares 1, 5 and 10 years", () => {
    const rows = compareYields(10_000, 0, 0.5, 4);
    expect(rows.map((r) => r.years)).toEqual([1, 5, 10]);
    expect(rows[0].yours).toBeCloseTo(10_050, 6);
    expect(rows[0].highYield).toBeCloseTo(10_400, 6);
    expect(rows[0].difference).toBeCloseTo(350, 6);
    expect(rows[2].contributed).toBe(10_000);
    expect(rows.every((r, i) => i === 0 || r.difference > rows[i - 1].difference)).toBe(true);
  });

  it("shows a negative difference when your rate is already higher", () => {
    expect(compareYields(1_000, 0, 5, 4)[0].difference).toBeLessThan(0);
  });
});

describe("subscription audit", () => {
  const subs: Subscription[] = [
    { id: "a", name: "Streaming", price: 15.49, cycle: "monthly", keep: true },
    { id: "b", name: "Cloud", price: 120, cycle: "yearly", keep: false },
    { id: "c", name: "Paper", price: 5, cycle: "weekly", keep: false },
  ];

  it("normalizes every billing cycle", () => {
    expect(yearlyCost({ price: 10, cycle: "weekly" })).toBe(520);
    expect(yearlyCost({ price: 10, cycle: "monthly" })).toBe(120);
    expect(monthlyCost({ price: 120, cycle: "yearly" })).toBe(10);
  });

  it("totals spending and the savings from cancelling", () => {
    const t = auditTotals(subs);
    expect(t.yearly).toBeCloseTo(15.49 * 12 + 120 + 260, 9);
    expect(t.monthly).toBeCloseTo(t.yearly / 12, 9);
    expect(t.savingsYearly).toBeCloseTo(380, 9);
    expect(t.cancelCount).toBe(2);
  });

  it("is all zeros for an empty list", () => {
    expect(auditTotals([])).toEqual({ monthly: 0, yearly: 0, savingsMonthly: 0, savingsYearly: 0, cancelCount: 0 });
  });

  it("round-trips through the share link, even with ~ and | in names", () => {
    const tricky = [...subs, { id: "d", name: "A~B|C & ü", price: 0, cycle: "monthly" as const, keep: true }];
    const back = decodeSubscriptions(encodeSubscriptions(tricky));
    const withoutId = (s: Subscription) => ({ name: s.name, price: s.price, cycle: s.cycle, keep: s.keep }); // ids are regenerated on decode
    expect(back.map(withoutId)).toEqual(tricky.map(withoutId));
  });

  it("skips malformed entries from a hand-edited link", () => {
    const back = decodeSubscriptions("Good~9.99~m~1|NoPrice~~m~1|Bad~-5~m~1|Weird~5~x~1|%E0%A4%A~5~m~1");
    expect(back.map((s) => s.name)).toEqual(["Good"]);
  });
});

describe("BNPL planner", () => {
  it("splits into four payments, with leftover cents first", () => {
    expect(splitInstallments(10_001)).toEqual([2_501, 2_500, 2_500, 2_500]);
    expect(splitInstallments(10_003)).toEqual([2_503, 2_500, 2_500, 2_500]);
    expect(splitInstallments(40_000).reduce((a, b) => a + b)).toBe(40_000);
  });

  it("adds days across month and year ends, independent of time zone", () => {
    expect(addDays("2026-12-25", 14)).toBe("2027-01-08");
    expect(addDays("2028-02-20", 14)).toBe("2028-03-05"); // leap year
    expect(addDays("2026-03-01", 14)).toBe("2026-03-15"); // US DST change week
  });

  it("schedules a payment today and then every two weeks", () => {
    const p = planPayments({ id: "1", name: "Shoes", total: 120, start: "2026-12-01" });
    expect(p.map((x) => [x.date, x.amountCents])).toEqual([
      ["2026-12-01", 3_000],
      ["2026-12-15", 3_000],
      ["2026-12-29", 3_000],
      ["2027-01-12", 3_000],
    ]);
  });

  it("stacks payments from different plans that fall on the same day", () => {
    const plans = [
      { id: "1", name: "Shoes", total: 120, start: "2026-12-01" },
      { id: "2", name: "Jacket", total: 200, start: "2026-12-15" },
    ];
    const cal = paymentCalendar(plans);
    expect(cal.map((d) => d.date)).toEqual(["2026-12-01", "2026-12-15", "2026-12-29", "2027-01-12", "2027-01-26"]);
    expect(cal[1]).toMatchObject({ totalCents: 3_000 + 5_000 });
    expect(busiestDay(cal)?.totalCents).toBe(8_000);
  });

  it("counts only payments due today or later as owed", () => {
    const plans = [{ id: "1", name: "Shoes", total: 120, start: "2026-12-01" }];
    expect(totalOwedCents(plans, "2026-11-30")).toBe(12_000);
    expect(totalOwedCents(plans, "2026-12-15")).toBe(9_000); // first payment already made
    expect(totalOwedCents(plans, "2027-02-01")).toBe(0);
    expect(busiestDay([])).toBeNull();
  });
});
