"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  auditTotals,
  decodeSubscriptions,
  encodeSubscriptions,
  monthlyCost,
  type Cycle,
  type Subscription,
} from "@/lib/calc/subscriptions";
import { money, moneyWhole, parseAmount } from "./format";
import { BigResult, syncUrl, ToolShell } from "./ToolShell";

const STORAGE_KEY = "fineprint.subscription-audit.v1";

/** Example rows so the tool shows something useful before you type. Clearly labeled as examples. */
const EXAMPLES: Subscription[] = [
  { id: "e1", name: "Video streaming", price: 15.49, cycle: "monthly", keep: true },
  { id: "e2", name: "Music", price: 10.99, cycle: "monthly", keep: true },
  { id: "e3", name: "Gym", price: 40, cycle: "monthly", keep: false },
  { id: "e4", name: "Cloud storage", price: 29.99, cycle: "yearly", keep: true },
];

type Row = { id: string; name: string; price: string; cycle: Cycle; keep: boolean };

const toRows = (subs: Subscription[]): Row[] => subs.map((s) => ({ ...s, price: String(s.price) }));

function toSubscriptions(rows: Row[]): Subscription[] {
  return rows.flatMap((r) => {
    const price = parseAmount(r.price);
    return price === null || price < 0 ? [] : [{ ...r, name: r.name.trim() || "Unnamed", price }];
  });
}

/** localStorage can throw (private mode, blocked storage); the tool works without it. */
function readStorage(): Subscription[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? decodeSubscriptions(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // ignore: remembering is a convenience only
  }
}

type Props = { initial?: { list?: string }; syncWithUrl?: boolean; formulaOpen?: boolean; headingLevel?: "h2" | "h3" };

export function SubscriptionAudit({ initial, syncWithUrl = false, formulaOpen, headingLevel }: Props) {
  const fromLink = initial?.list ? decodeSubscriptions(initial.list) : [];
  const [rows, setRows] = useState<Row[]>(() => toRows(fromLink.length ? fromLink : EXAMPLES));
  const [isExample, setIsExample] = useState(fromLink.length === 0);
  const [remember, setRemember] = useState(false);
  const nextId = useRef(0);
  const lastNameInput = useRef<HTMLInputElement>(null);
  const focusNew = useRef(false);

  // A saved list (opt-in) is restored after hydration; a shared link takes priority over it.
  useEffect(() => {
    if (fromLink.length) return;
    const saved = readStorage();
    if (saved?.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage, unavailable during prerender
      setRows(toRows(saved));
      setIsExample(false);
      setRemember(true);
    }
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subs = useMemo(() => toSubscriptions(rows), [rows]);
  const encoded = encodeSubscriptions(subs);
  const totals = auditTotals(subs);

  useEffect(() => syncUrl(syncWithUrl, { list: encoded }), [syncWithUrl, encoded]);
  useEffect(() => {
    if (remember) writeStorage(encoded);
  }, [remember, encoded]);
  useEffect(() => {
    if (focusNew.current) {
      lastNameInput.current?.focus();
      focusNew.current = false;
    }
  }, [rows.length]);

  const update = (id: string, patch: Partial<Row>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setIsExample(false);
  };
  const add = () => {
    focusNew.current = true;
    setRows((prev) => [...prev, { id: `n${nextId.current++}`, name: "", price: "", cycle: "monthly", keep: true }]);
    setIsExample(false);
  };
  const clearAll = () => {
    focusNew.current = true;
    setRows([{ id: `n${nextId.current++}`, name: "", price: "", cycle: "monthly", keep: true }]);
    setIsExample(false);
  };

  const summary = `${subs.length} ${subs.length === 1 ? "subscription costs" : "subscriptions cost"} ${money(totals.monthly)} a month, ${money(totals.yearly)} a year. Cancelling the ${totals.cancelCount} you wouldn't sign up for today saves ${money(totals.savingsYearly)} a year.`;

  return (
    <ToolShell
      title="Subscription audit"
      toolId="subscription-audit"
      shareParams={{ list: encoded }}
      formulaOpen={formulaOpen}
      headingLevel={headingLevel}
      summary={summary}
      inputs={
        <>
          {isExample && (
            <p className="rounded-lg bg-sky p-3 text-sm text-ink">
              These are <strong>example</strong> subscriptions. Replace them with yours, or{" "}
              <button type="button" onClick={clearAll} className="font-semibold text-navy underline">
                start with an empty list
              </button>
              .
            </p>
          )}
          <ul className="space-y-3">
            {rows.map((r, i) => (
              <SubscriptionRow
                key={r.id}
                row={r}
                index={i}
                nameRef={i === rows.length - 1 ? lastNameInput : undefined}
                onChange={(patch) => update(r.id, patch)}
                onRemove={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
              />
            ))}
          </ul>
          <button
            type="button"
            onClick={add}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy px-4 font-semibold text-navy hover:bg-sky"
          >
            <Plus aria-hidden className="size-4" />
            Add a subscription
          </button>
          <label className="flex items-start gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => {
                setRemember(e.target.checked);
                if (!e.target.checked) writeStorage(null);
              }}
              className="mt-1 size-4 accent-navy"
            />
            <span>Remember my list on this device (saved in this browser only, never sent to us).</span>
          </label>
        </>
      }
      results={
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <BigResult
              label="You spend each month"
              value={money(totals.monthly)}
              tone="cost"
              note={`${money(totals.yearly)} a year`}
            />
            <BigResult
              label="Savings found"
              value={`+${moneyWhole(totals.savingsYearly)}/yr`}
              tone="save"
              note={
                totals.cancelCount
                  ? `by cancelling ${totals.cancelCount} you wouldn't sign up for today (${money(totals.savingsMonthly)}/mo)`
                  : "Mark anything you wouldn't sign up for today."
              }
            />
          </div>
          {subs.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-base tabular">
                <caption className="sr-only">Each subscription&apos;s monthly and yearly cost</caption>
                <thead className="bg-paper text-sm">
                  <tr>
                    <th scope="col" className="p-3">
                      Subscription
                    </th>
                    <th scope="col" className="p-3">
                      Per month
                    </th>
                    <th scope="col" className="p-3">
                      Keep?
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...subs]
                    .sort((a, b) => monthlyCost(b) - monthlyCost(a))
                    .map((s) => (
                      <tr key={s.id} className="border-t border-border">
                        <th scope="row" className="p-3 font-normal">
                          {s.name}
                        </th>
                        <td className="p-3">{money(monthlyCost(s))}</td>
                        <td className={s.keep ? "p-3" : "p-3 font-semibold text-alert"}>
                          {s.keep ? "Keep" : "Cancel"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      }
      formula={
        <>
          <p>Every price is converted to a yearly cost, then divided by 12 for the monthly view:</p>
          <p className="rounded-lg bg-sky px-3 py-2 font-mono text-sm tabular">
            yearly = weekly price × 52, or monthly price × 12, or the yearly price
            <br />
            savings = yearly cost of everything you wouldn&apos;t sign up for today
          </p>
        </>
      }
      assumptions={[
        "Prices stay the same (many subscriptions raise prices over time).",
        "Taxes and one-off fees aren't included.",
      ]}
    />
  );
}

function SubscriptionRow({
  row,
  index,
  nameRef,
  onChange,
  onRemove,
}: {
  row: Row;
  index: number;
  nameRef?: React.Ref<HTMLInputElement>;
  onChange: (patch: Partial<Row>) => void;
  onRemove: () => void;
}) {
  const id = useId();
  const n = index + 1;
  const invalidPrice = row.price !== "" && (parseAmount(row.price) === null || parseAmount(row.price)! < 0);
  return (
    <li className="space-y-2 rounded-lg border border-border bg-paper p-3">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor={`${id}-name`} className="text-sm font-semibold text-ink">
            Subscription {n}
          </label>
          <input
            ref={nameRef}
            id={`${id}-name`}
            value={row.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Name"
            maxLength={60}
            className="mt-1 min-h-11 w-full rounded-lg border-2 border-border bg-surface px-3 text-ink focus:border-navy focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-alert"
        >
          <Trash2 aria-hidden className="size-5" />
          <span className="sr-only">Remove subscription {n}</span>
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor={`${id}-price`} className="text-sm text-muted">
            Price
          </label>
          <div className="mt-1 flex items-center rounded-lg border-2 border-border bg-surface focus-within:border-navy">
            <span aria-hidden className="pl-3 text-muted">
              $
            </span>
            <input
              id={`${id}-price`}
              inputMode="decimal"
              value={row.price}
              onChange={(e) => onChange({ price: e.target.value })}
              aria-invalid={invalidPrice || undefined}
              className="min-h-11 w-full min-w-0 bg-transparent px-2 text-ink tabular outline-none"
            />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-cycle`} className="text-sm text-muted">
            Billed
          </label>
          <select
            id={`${id}-cycle`}
            value={row.cycle}
            onChange={(e) => onChange({ cycle: e.target.value as Cycle })}
            className="mt-1 min-h-11 w-full rounded-lg border-2 border-border bg-surface px-2 text-ink focus:border-navy focus:outline-none"
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={row.keep}
          onChange={(e) => onChange({ keep: e.target.checked })}
          className="size-4 accent-navy"
        />
        Would you sign up for this today?
      </label>
    </li>
  );
}
