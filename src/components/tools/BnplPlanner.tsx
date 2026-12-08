"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { CalendarClock, Plus, Trash2, TriangleAlert } from "lucide-react";
import {
  addDays,
  busiestDay,
  INSTALLMENTS,
  INTERVAL_DAYS,
  paymentCalendar,
  totalOwedCents,
  type Plan,
} from "@/lib/calc/bnpl";
import { SERIES_COLORS, StackedBars } from "./charts";
import { NumberField, TextField } from "./fields";
import { money, moneyCents, parseAmount, shortDate } from "./format";
import { BigResult, syncUrl, ToolShell } from "./ToolShell";

/** Today's local date as "YYYY-MM-DD". Read on the client only; null while prerendering. */
function useToday(): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    },
    () => null,
  );
}

const MAX_SERIES = SERIES_COLORS.length;

/** Share-link format: "Store~120~2026-12-01|..." (names URI-encoded, "~" included). */
function encodePlans(plans: Plan[]): string {
  return plans.map((p) => [encodeURIComponent(p.name).replace(/~/g, "%7E"), p.total, p.start].join("~")).join("|");
}

function decodePlans(value: string | undefined): Plan[] {
  if (!value) return [];
  return value
    .split("|")
    .slice(0, 30)
    .flatMap((entry, i) => {
      const [rawName, rawTotal, start] = entry.split("~");
      let name = "";
      try {
        name = decodeURIComponent(rawName ?? "").slice(0, 40);
      } catch {
        return [];
      }
      const total = rawTotal ? Number(rawTotal) : NaN;
      if (
        !name ||
        !Number.isFinite(total) ||
        total <= 0 ||
        total > 100_000 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(start ?? "")
      ) {
        return [];
      }
      return [{ id: `l${i}`, name, total, start: start! }];
    });
}

type Props = { initial?: { plans?: string }; syncWithUrl?: boolean; formulaOpen?: boolean; headingLevel?: "h2" | "h3" };

export function BnplPlanner({ initial, syncWithUrl = false, formulaOpen, headingLevel }: Props) {
  const today = useToday();
  const [plans, setPlans] = useState<Plan[]>(() => decodePlans(initial?.plans));
  const [name, setName] = useState("");
  const [total, setTotal] = useState("");
  const [start, setStart] = useState("");
  const [error, setError] = useState<string | null>(null);
  const nextId = useRef(0);

  const encoded = encodePlans(plans);
  useEffect(() => syncUrl(syncWithUrl, { plans: encoded }), [syncWithUrl, encoded]);

  const calendar = useMemo(() => paymentCalendar(plans), [plans]);
  const upcoming = today ? calendar.filter((d) => d.date >= today) : calendar;
  const owed = today ? totalOwedCents(plans, today) : 0;
  const peak = busiestDay(upcoming);
  const stacked = upcoming.filter((d) => d.payments.length > 1);

  // Series identity follows the plan (fixed order), never its rank; past 8 plans fold into "Other plans".
  const seriesName = (planIndex: number, planName: string) =>
    planIndex < MAX_SERIES - 1 || plans.length <= MAX_SERIES ? planName : "Other plans";
  const seriesOrder = [...new Set(plans.map((p, i) => seriesName(i, p.name)))];
  const bars = upcoming.map((d) => {
    const bySeries = new Map<string, number>();
    for (const p of d.payments) {
      const idx = plans.findIndex((x) => x.id === p.planId);
      const s = seriesName(idx, p.planName);
      bySeries.set(s, (bySeries.get(s) ?? 0) + p.amountCents / 100);
    }
    return {
      key: d.date,
      label: shortDate(d.date).replace(/^\w+, /, ""),
      segments: seriesOrder.filter((s) => bySeries.has(s)).map((s) => ({ series: s, value: bySeries.get(s)! })),
    };
  });

  function addPlan() {
    const amount = parseAmount(total);
    const date = start || today;
    if (!name.trim()) return setError("Give the purchase a name, like the store.");
    if (amount === null || amount <= 0 || amount > 100_000) return setError("Enter a purchase total above $0.");
    if (!date) return setError("Pick the purchase date.");
    setPlans((prev) => [
      ...prev,
      { id: `p${nextId.current++}`, name: name.trim().slice(0, 40), total: amount, start: date },
    ]);
    setName("");
    setTotal("");
    setError(null);
  }

  function addExamples() {
    if (!today) return;
    setPlans((prev) => [
      ...prev,
      { id: `x${nextId.current++}`, name: "Example: sneakers", total: 160, start: addDays(today, -7) },
      { id: `x${nextId.current++}`, name: "Example: headphones", total: 240, start: today },
      { id: `x${nextId.current++}`, name: "Example: jacket", total: 120, start: addDays(today, 7) },
    ]);
  }

  // Unique plan names make the legend and tooltips unambiguous.
  const duplicateName = plans.some((p, i) => plans.findIndex((q) => q.name === p.name) !== i);

  const summary = plans.length
    ? `${plans.length} ${plans.length === 1 ? "plan" : "plans"}. You still owe ${moneyCents(owed)}.${peak ? ` Biggest payment day: ${shortDate(peak.date)}, ${moneyCents(peak.totalCents)}.` : ""}`
    : "No plans added yet.";

  return (
    <ToolShell
      title="Buy now, pay later planner"
      toolId="bnpl-planner"
      shareParams={{ plans: encoded }}
      formulaOpen={formulaOpen}
      headingLevel={headingLevel}
      summary={summary}
      onSubmit={addPlan}
      inputs={
        <>
          <TextField label="Store or item" value={name} onChange={setName} />
          <NumberField label="Purchase total" prefix="$" value={total} onChange={setTotal} />
          <div>
            <label htmlFor="bnpl-start" className="block text-base font-semibold text-ink">
              Purchase date
            </label>
            <p className="text-sm text-muted">The first of {INSTALLMENTS} payments is due that day.</p>
            <input
              id="bnpl-start"
              type="date"
              value={start || today || ""}
              onChange={(e) => setStart(e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border-2 border-border bg-surface px-3 text-ink focus:border-navy focus:outline-none"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm font-semibold text-alert">
              {error}
            </p>
          )}
          {/* type="submit" so Enter in any field adds the plan (implicit submission needs a submit button) */}
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-navy px-5 font-semibold text-surface hover:bg-navy-700"
          >
            <Plus aria-hidden className="size-4" />
            Add this plan
          </button>

          {plans.length > 0 && (
            <ul className="space-y-2" aria-label="Your plans">
              {plans.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-paper p-3 text-base"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{p.name}</span>
                    <span className="text-sm text-muted tabular">
                      {money(p.total)} from {shortDate(p.start)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setPlans((prev) => prev.filter((x) => x.id !== p.id))}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-alert"
                  >
                    <Trash2 aria-hidden className="size-5" />
                    <span className="sr-only">Remove {p.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      }
      results={
        plans.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-5 text-ink">
            <p>Add each pay-in-4 plan you have to see every payment on one calendar, and what you still owe.</p>
            <button
              type="button"
              onClick={addExamples}
              disabled={!today}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy px-4 font-semibold text-navy hover:bg-sky disabled:opacity-60"
            >
              Try it with example plans
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <BigResult
                label="You still owe"
                value={moneyCents(owed)}
                tone="cost"
                note={`across ${plans.length} ${plans.length === 1 ? "plan" : "plans"}`}
              />
              {peak && (
                <BigResult
                  label="Biggest payment day"
                  value={moneyCents(peak.totalCents)}
                  tone="neutral"
                  note={`${shortDate(peak.date)}${peak.payments.length > 1 ? `, ${peak.payments.length} payments at once` : ""}`}
                />
              )}
            </div>

            {stacked.length > 0 && (
              <p className="flex gap-2 rounded-lg border-2 border-alert bg-surface p-3 text-ink">
                <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-alert" />
                <span>
                  <strong>Payments stack up</strong> on {stacked.length} {stacked.length === 1 ? "day" : "days"}. Make
                  sure your account can cover them, or a failed payment could mean a late fee.
                </span>
              </p>
            )}
            {duplicateName && (
              <p className="text-sm text-muted">
                Tip: give each plan a different name so the chart can tell them apart.
              </p>
            )}

            {bars.length > 0 && (
              <div>
                <p className="mb-1 text-sm font-semibold text-ink">Upcoming payments by date</p>
                <StackedBars
                  bars={bars}
                  seriesOrder={seriesOrder}
                  label={`Upcoming buy now, pay later payments by date. ${summary}`}
                  formatY={(v) => money(v)}
                />
              </div>
            )}

            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <CalendarClock aria-hidden className="size-4" />
                Payment calendar
              </p>
              <ol className="mt-2 divide-y divide-border rounded-lg border border-border">
                {calendar.map((d) => {
                  const past = today !== null && d.date < today;
                  return (
                    <li key={d.date} className={past ? "p-3 text-muted" : "p-3 text-ink"}>
                      <p className="flex justify-between gap-3 font-semibold tabular">
                        <span>
                          {shortDate(d.date)}
                          {past && <span className="font-normal"> (paid)</span>}
                        </span>
                        <span>{moneyCents(d.totalCents)}</span>
                      </p>
                      <ul className="mt-1 text-sm tabular">
                        {d.payments.map((p) => (
                          <li key={`${p.planId}-${p.number}`} className="flex justify-between gap-3">
                            <span>
                              {p.planName}, payment {p.number} of {INSTALLMENTS}
                            </span>
                            <span>{moneyCents(p.amountCents)}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )
      }
      formula={
        <>
          <p>
            Each purchase is split into {INSTALLMENTS} equal payments, {INTERVAL_DAYS} days apart. Payments from
            different plans that fall on the same day are added together:
          </p>
          <p className="rounded-lg bg-sky px-3 py-2 font-mono text-sm tabular">
            payment = total ÷ {INSTALLMENTS} (leftover cents go on the first payment)
            <br />
            due dates = purchase date + 0, {INTERVAL_DAYS}, {INTERVAL_DAYS * 2} and {INTERVAL_DAYS * 3} days
            <br />
            still owed = every payment due today or later
          </p>
        </>
      }
      assumptions={[
        "Standard pay-in-4 plans with no interest; the first payment is due on the purchase date.",
        "Every payment is made on time (missed payments can add late fees, depending on the company and your state).",
        "Payments dated before today count as already paid.",
      ]}
    />
  );
}
