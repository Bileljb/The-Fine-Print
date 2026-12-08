"use client";

import { useEffect, useMemo, useState } from "react";
import { compareYields } from "@/lib/calc/savings";
import { NumberField } from "./fields";
import { money, moneyWhole, parseAmount } from "./format";
import { BigResult, syncUrl, ToolShell } from "./ToolShell";

export const SAVINGS_DEFAULTS = { balance: "10000", deposit: "200", yours: "0.5", high: "4" };
type Params = typeof SAVINGS_DEFAULTS;

type Props = { initial?: Partial<Params>; syncWithUrl?: boolean; formulaOpen?: boolean; headingLevel?: "h2" | "h3" };

export function SavingsYield({ initial, syncWithUrl = false, formulaOpen, headingLevel }: Props) {
  const [values, setValues] = useState<Params>({ ...SAVINGS_DEFAULTS, ...initial });
  const set = (key: keyof Params) => (v: string) => setValues((prev) => ({ ...prev, [key]: v }));
  useEffect(() => syncUrl(syncWithUrl, values), [syncWithUrl, values]);

  const balance = parseAmount(values.balance);
  const deposit = values.deposit.trim() === "" ? 0 : parseAmount(values.deposit);
  const yours = parseAmount(values.yours);
  const high = parseAmount(values.high);
  const rateError = (r: number | null) => (r === null || r < 0 || r > 25 ? "Enter a rate between 0% and 25%." : null);
  const errors = {
    balance: balance === null || balance < 0 || balance > 10_000_000 ? "Enter an amount from $0 to $10,000,000." : null,
    deposit: deposit === null || deposit < 0 || deposit > 1_000_000 ? "Enter $0 or more." : null,
    yours: rateError(yours),
    high: rateError(high),
  };
  const valid = !Object.values(errors).some(Boolean);

  const rows = useMemo(
    () => (valid ? compareYields(balance!, deposit!, yours!, high!) : null),
    [valid, balance, deposit, yours, high],
  );
  const tenYear = rows?.[2];

  const summary = tenYear
    ? `After 10 years: ${money(tenYear.yours)} at ${yours}% versus ${money(tenYear.highYield)} at ${high}%, a difference of ${money(Math.abs(tenYear.difference))}.`
    : "Enter your balance and both rates.";

  return (
    <ToolShell
      title="Savings yield calculator"
      toolId="savings-yield"
      shareParams={values}
      formulaOpen={formulaOpen}
      headingLevel={headingLevel}
      summary={summary}
      inputs={
        <>
          <NumberField
            label="Money in savings"
            prefix="$"
            value={values.balance}
            onChange={set("balance")}
            error={errors.balance}
          />
          <NumberField
            label="Added each month"
            prefix="$"
            hint="Optional. Leave at 0 if you don't add money."
            value={values.deposit}
            onChange={set("deposit")}
            error={errors.deposit}
          />
          <NumberField
            label="Your account's rate (APY)"
            suffix="%"
            hint="Shown in your bank app or on your statement."
            value={values.yours}
            onChange={set("yours")}
            error={errors.yours}
          />
          <NumberField
            label="High-yield rate to compare (APY)"
            suffix="%"
            hint="Check current rates at a few FDIC-insured banks."
            value={values.high}
            onChange={set("high")}
            error={errors.high}
          />
        </>
      }
      results={
        !rows || !tenYear ? (
          <p className="text-muted">Fix the highlighted fields to see your results.</p>
        ) : (
          <div className="space-y-5">
            {tenYear.difference >= 0 ? (
              <BigResult
                label="Extra you'd earn in 10 years at the higher rate"
                value={`+${moneyWhole(tenYear.difference)}`}
                tone="save"
                note={`That's ${moneyWhole(rows[0].difference)} more in the first year alone.`}
              />
            ) : (
              <BigResult
                label="Your rate is already higher. In 10 years you'd earn"
                value={`+${moneyWhole(-tenYear.difference)}`}
                tone="save"
                note="more than at the rate you're comparing."
              />
            )}
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-base tabular">
                <caption className="sr-only">Balance after 1, 5 and 10 years at each rate</caption>
                <thead className="bg-paper text-sm">
                  <tr>
                    <th scope="col" className="p-3">
                      After
                    </th>
                    <th scope="col" className="p-3">
                      At {yours}%
                    </th>
                    <th scope="col" className="p-3">
                      At {high}%
                    </th>
                    <th scope="col" className="p-3">
                      Difference
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.years} className="border-t border-border">
                      <th scope="row" className="p-3 font-semibold">
                        {r.years} {r.years === 1 ? "year" : "years"}
                      </th>
                      <td className="p-3">{money(r.yours)}</td>
                      <td className="p-3">{money(r.highYield)}</td>
                      <td
                        className={r.difference >= 0 ? "p-3 font-semibold text-money" : "p-3 font-semibold text-alert"}
                      >
                        {r.difference >= 0 ? "+" : "−"}
                        {money(Math.abs(r.difference))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted">
              You put in {money(tenYear.contributed)} over 10 years. Everything above that is interest.
            </p>
          </div>
        )
      }
      formula={
        <>
          <p>We turn each APY into its monthly rate, then grow your balance month by month:</p>
          <p className="rounded-lg bg-sky px-3 py-2 font-mono text-sm tabular">
            monthly rate r = (1 + APY)^(1/12) − 1
            <br />
            balance after n months = P(1 + r)^n + D × ((1 + r)^n − 1) ÷ r
          </p>
          <p>P is what you have now and D is what you add each month.</p>
        </>
      }
      assumptions={[
        "Both rates are APYs and stay the same for the whole period (real rates change).",
        "Monthly deposits are added at the end of each month.",
        "No taxes, fees or withdrawals.",
      ]}
    />
  );
}
