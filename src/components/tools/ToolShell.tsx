"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Link2, Lock, Mail } from "lucide-react";
import { cn } from "@/lib/cn";

type ToolShellProps = {
  title: string;
  /** Tool id, used for the share link (/tools/{id}?...). */
  toolId: string;
  /** Current inputs as URL params, so "Copy link" reproduces exactly these numbers. */
  shareParams: Record<string, string>;
  inputs: React.ReactNode;
  results: React.ReactNode;
  /** One or two sentences summarizing the result, announced to screen readers when it changes. */
  summary: string;
  formula: React.ReactNode;
  assumptions: string[];
  /** Open the formula by default (tool pages); collapsed in article embeds. */
  formulaOpen?: boolean;
  headingLevel?: "h2" | "h3";
  /** Called when Enter is pressed in an input (e.g. to add a list item). */
  onSubmit?: () => void;
};

/** Shared frame for every calculator: inputs, live results, formula, privacy note, share link. */
export function ToolShell({
  title,
  toolId,
  shareParams,
  inputs,
  results,
  summary,
  formula,
  assumptions,
  formulaOpen = false,
  headingLevel: Heading = "h2",
  onSubmit,
}: ToolShellProps) {
  return (
    <section aria-label={title} className="rounded-card border border-border bg-surface shadow-[0_1px_0_var(--border)]">
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit?.();
          }}
          aria-label={`${title}: your numbers`}
        >
          <Heading className="font-hand text-2xl text-navy">Your numbers</Heading>
          {inputs}
        </form>
        <div className="min-w-0">
          <Heading className="font-hand text-2xl text-navy">Results</Heading>
          {/* Polite live region: announces the one-line summary, not every number. */}
          <p aria-live="polite" className="sr-only">
            {summary}
          </p>
          <div className="mt-3">{results}</div>
        </div>
      </div>

      <div className="space-y-3 border-t border-border px-5 py-4 sm:px-6">
        <details open={formulaOpen} className="group">
          <summary className="cursor-pointer font-semibold text-navy">How we calculate this</summary>
          <div className="mt-3 space-y-3 text-base text-ink">
            {formula}
            <div>
              <p className="font-semibold">Assumptions</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {assumptions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </div>
        </details>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm text-muted">
            <Lock aria-hidden className="size-4" />
            Your numbers never leave your device.
          </p>
          <ShareButton toolId={toolId} params={shareParams} />
        </div>
      </div>

      <div className="on-dark flex flex-wrap items-center justify-between gap-3 rounded-b-card bg-navy-700 px-5 py-4 text-paper sm:px-6">
        <p className="flex items-center gap-2 text-base">
          <Mail aria-hidden className="size-5 text-highlight" />
          Check the rest of your money in 10 minutes.
        </p>
        <Link href="/newsletter" className="font-semibold text-highlight">
          Get the full audit checklist
        </Link>
      </div>
    </section>
  );
}

function ShareButton({ toolId, params }: { toolId: string; params: Record<string, string> }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = new URL(`/tools/${toolId}`, window.location.origin);
    for (const [k, v] of Object.entries(params)) if (v !== "") url.searchParams.set(k, v);
    try {
      await navigator.clipboard.writeText(url.toString());
    } catch {
      window.prompt("Copy this link:", url.toString()); // clipboard blocked (e.g. insecure context)
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-4 text-sm font-semibold",
        copied ? "border-money text-money" : "border-navy text-navy hover:bg-sky",
      )}
    >
      {copied ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}
      <span aria-live="polite">{copied ? "Link copied" : "Copy link to these numbers"}</span>
    </button>
  );
}

/** Keeps the page URL in sync with the inputs (tool pages only), without a navigation. */
export function syncUrl(enabled: boolean, params: Record<string, string>) {
  if (!enabled || typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.search = "";
  for (const [k, v] of Object.entries(params)) if (v !== "") url.searchParams.set(k, v);
  window.history.replaceState(window.history.state, "", url);
}

/** Big result number in Patrick Hand. Tone is always paired with words, never color alone. */
export function BigResult({
  label,
  value,
  tone = "neutral",
  note,
}: {
  label: string;
  value: string;
  tone?: "neutral" | "cost" | "save";
  note?: string;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p
        className={cn(
          "font-hand text-4xl leading-tight tabular sm:text-5xl",
          tone === "cost" ? "text-alert" : tone === "save" ? "text-money" : "text-navy",
        )}
      >
        {value}
      </p>
      {note && <p className="text-sm text-muted">{note}</p>}
    </div>
  );
}
