"use client";

import { useEffect, useMemo, useState } from "react";
import { TriangleAlert } from "lucide-react";
import {
  MIN_PAYMENT_FLOOR_CENTS,
  MIN_PAYMENT_PERCENT,
  minimumPaymentCents,
  monthlyInterestCents,
  simulatePayoff,
} from "@/lib/calc/credit-card";
import { LineChart, SERIES_COLORS } from "./charts";
import { NumberField } from "./fields";
import { duration, money, moneyCents, moneyWhole, parseAmount } from "./format";
import { BigResult, syncUrl, ToolShell } from "./ToolShell";

export const CREDIT_CARD_DEFAULTS = { balance: "5000", apr: "24", payment: "250" };
type Params = typeof CREDIT_CARD_DEFAULTS;

type Props = { initial?: Partial<Params>; syncWithUrl?: boolean; formulaOpen?: boolean; headingLevel?: "h2" | "h3" };

export function CreditCardPayoff({ initial, syncWithUrl = false, formulaOpen, headingLevel }: Props) {
  const [values, setValues] = useState<Params>({ ...CREDIT_CARD_DEFAULTS, ...initial });
  const set = (key: keyof Params) => (v: string) => setValues((prev) => ({ ...prev, [key]: v }));
  useEffect(() => syncUrl(syncWithUrl, values), [syncWithUrl, values]);

  const balance = parseAmount(values.balance);
  const apr = parseAmount(values.apr);
  const payment = parseAmount(values.payment);
  const errors = {
    balance:
      balance === null || balance <= 0 || balance > 1_000_000 ? "Enter a balance between $1 and $1,000,000." : null,
    apr: apr === null || apr < 0 || apr > 100 ? "Enter an APR between 0% and 100%." : null,
    payment: payment === null || payment <= 0 || payment > 1_000_000 ? "Enter a monthly payment above $0." : null,
  };
  const valid = !errors.balance && !errors.apr && !errors.payment;

  const result = useMemo(() => {
    if (!valid) return null;
    const balanceCents = Math.round(balance! * 100);
    return {
      minimum: simulatePayoff(balanceCents, apr!, { kind: "minimum" }),
      fixed: simulatePayoff(balanceCents, apr!, { kind: "fixed", paymentCents: Math.round(payment! * 100) }),
      firstMinimum: minimumPaymentCents(balanceCents, apr!),
      firstInterest: monthlyInterestCents(balanceCents, apr!),
    };
  }, [valid, balance, apr, payment]);

  const fixedLabel = payment ? `${money(payment)} a month` : "Your payment";
  let summary = "Enter your balance, APR and monthly payment.";
  if (result) {
    summary =
      result.fixed.months === null
        ? `A payment of ${money(payment!)} doesn't cover the ${moneyCents(result.firstInterest)} monthly interest, so the balance never goes down.`
        : `Paying ${money(payment!)} a month clears the card in ${duration(result.fixed.months)} with ${moneyCents(result.fixed.totalInterestCents)} interest. Minimum payments take ${duration(result.minimum.months!)} and cost ${moneyCents(result.minimum.totalInterestCents)} interest.`;
  }

  return (
    <ToolShell
      title="Credit card payoff calculator"
      toolId="credit-card-payoff"
      shareParams={values}
      formulaOpen={formulaOpen}
      headingLevel={headingLevel}
      summary={summary}
      inputs={
        <>
          <NumberField
            label="Card balance"
            prefix="$"
            value={values.balance}
            onChange={set("balance")}
            error={errors.balance}
          />
          <NumberField
            label="APR"
            suffix="%"
            hint="The purchase APR on your statement."
            value={values.apr}
            onChange={set("apr")}
            error={errors.apr}
          />
          <NumberField
            label="What you can pay each month"
            prefix="$"
            value={values.payment}
            onChange={set("payment")}
            error={errors.payment}
          />
        </>
      }
      results={
        !result ? (
          <p className="text-muted">Fix the highlighted fields to see your results.</p>
        ) : (
          <CreditCardResults result={result} payment={payment!} fixedLabel={fixedLabel} />
        )
      }
      formula={
        <>
          <p>Each month, we add interest and subtract your payment, until the balance reaches $0:</p>
          <p className="rounded-lg bg-sky px-3 py-2 font-mono text-sm tabular">
            interest = balance × APR ÷ 12
            <br />
            new balance = balance + interest − payment
          </p>
          <p>
            For the minimum payment we use a common card rule: {MIN_PAYMENT_PERCENT}% of the balance plus that
            month&apos;s interest, or {moneyCents(MIN_PAYMENT_FLOOR_CENTS)}, whichever is higher. Your card&apos;s rule
            may differ; it&apos;s on your statement.
          </p>
        </>
      }
      assumptions={[
        "The APR stays the same, and interest is charged monthly at APR ÷ 12.",
        "No new purchases, fees or penalty rates.",
        "Amounts are rounded to the cent each month, like a statement.",
      ]}
    />
  );
}

function CreditCardResults({
  result,
  payment,
  fixedLabel,
}: {
  result: {
    minimum: ReturnType<typeof simulatePayoff>;
    fixed: ReturnType<typeof simulatePayoff>;
    firstMinimum: number;
    firstInterest: number;
  };
  payment: number;
  fixedLabel: string;
}) {
  const { minimum, fixed, firstMinimum, firstInterest } = result;
  const neverPaysOff = fixed.months === null;
  const belowMinimum = Math.round(payment * 100) < firstMinimum;
  const saved = neverPaysOff ? 0 : minimum.totalInterestCents - fixed.totalInterestCents;
  const sooner = neverPaysOff ? 0 : minimum.months! - fixed.months!;

  const rows = [
    { name: "Minimum payments only", color: SERIES_COLORS[1], r: minimum },
    { name: fixedLabel, color: SERIES_COLORS[0], r: fixed },
  ];

  return (
    <div className="space-y-5">
      {neverPaysOff ? (
        <p role="alert" className="flex gap-2 rounded-lg border-2 border-alert bg-surface p-4 text-ink">
          <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-alert" />
          <span>
            <strong>This payment never pays the card off.</strong> {money(payment)} doesn&apos;t cover the{" "}
            {moneyCents(firstInterest)} of interest charged each month, so the balance never goes down.
          </span>
        </p>
      ) : saved > 0 ? (
        <BigResult
          label={`Paying ${fixedLabel} instead of the minimum`}
          value={`You save ${moneyWhole(saved / 100)}`}
          tone="save"
          note={`in interest, and you're debt-free ${duration(sooner)} sooner.`}
        />
      ) : (
        <BigResult label="Interest you'll pay" value={moneyWhole(fixed.totalInterestCents / 100)} tone="cost" />
      )}

      {belowMinimum && !neverPaysOff && (
        <p className="flex gap-2 text-sm text-ink">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-alert" />
          This is below the minimum your card would likely ask for this month ({moneyCents(firstMinimum)}), which can
          mean late fees.
        </p>
      )}

      <dl className="grid gap-3 sm:grid-cols-2">
        {rows.map(({ name, color, r }) => (
          <div key={name} className="rounded-lg border border-border p-4">
            <dt className="flex items-center gap-2 font-semibold text-ink">
              <span aria-hidden className="inline-block h-1 w-4 rounded-full" style={{ background: color }} />
              {name}
            </dt>
            <dd className="mt-2 space-y-1 text-base text-ink tabular">
              {r.months === null ? (
                <p className="font-semibold text-alert">Never paid off</p>
              ) : (
                <>
                  <p>
                    Paid off in <strong>{duration(r.months)}</strong>
                  </p>
                  <p>
                    Interest (cost): <strong className="text-alert">{moneyCents(r.totalInterestCents)}</strong>
                  </p>
                  <p>Total paid: {moneyCents(r.totalPaidCents)}</p>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div>
        <p className="mb-1 text-sm font-semibold text-ink">Balance over time</p>
        <LineChart
          label={`Card balance over time. Minimum payments: ${duration(minimum.months!)} to pay off.${
            neverPaysOff ? "" : ` ${fixedLabel}: ${duration(fixed.months!)}.`
          }`}
          series={[
            ...(neverPaysOff
              ? []
              : [{ name: fixedLabel, color: SERIES_COLORS[0], values: fixed.balances.map((c) => c / 100) }]),
            { name: "Minimum payments only", color: SERIES_COLORS[1], values: minimum.balances.map((c) => c / 100) },
          ]}
          formatY={(v) => moneyWhole(v)}
          formatX={(i) => (i === 0 ? "Now" : i < 12 ? `Month ${i}` : `Year ${Math.floor(i / 12)}`)}
        />
        <BalanceTable minimum={minimum.balances} fixed={neverPaysOff ? null : fixed.balances} fixedLabel={fixedLabel} />
      </div>
    </div>
  );
}

/** Year-by-year table view of the chart. */
function BalanceTable({
  minimum,
  fixed,
  fixedLabel,
}: {
  minimum: number[];
  fixed: number[] | null;
  fixedLabel: string;
}) {
  const years = Math.ceil((minimum.length - 1) / 12);
  const at = (arr: number[], m: number) => moneyCents(arr[Math.min(m, arr.length - 1)]);
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-sm font-semibold text-navy">Show as a table</summary>
      <div className="mt-2 max-h-72 overflow-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm tabular">
          <caption className="sr-only">Card balance at the end of each year</caption>
          <thead className="sticky top-0 bg-paper">
            <tr>
              <th scope="col" className="p-2">
                End of year
              </th>
              {fixed && (
                <th scope="col" className="p-2">
                  {fixedLabel}
                </th>
              )}
              <th scope="col" className="p-2">
                Minimum payments
              </th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: years }, (_, i) => (i + 1) * 12).map((m) => (
              <tr key={m} className="border-t border-border">
                <th scope="row" className="p-2 font-normal">
                  {m / 12}
                </th>
                {fixed && <td className="p-2">{at(fixed, m)}</td>}
                <td className="p-2">{at(minimum, m)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
