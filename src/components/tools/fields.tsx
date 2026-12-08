"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Shown inside the field before the value, e.g. "$". */
  prefix?: string;
  /** Shown after the value, e.g. "%". */
  suffix?: string;
  hint?: string;
  error?: string | null;
  className?: string;
};

/**
 * Money/percent input. A text field with inputMode="decimal" (not type="number"),
 * so typing "$1,200" works and the value never jumps on scroll.
 */
export function NumberField({ label, value, onChange, prefix, suffix, hint, error, className }: NumberFieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-base font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <div
        className={cn(
          "mt-1.5 flex items-center rounded-lg border-2 bg-surface focus-within:border-navy",
          error ? "border-alert" : "border-border",
        )}
      >
        {prefix && (
          <span aria-hidden className="pl-3 text-muted">
            {prefix}
          </span>
        )}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="min-h-11 w-full min-w-0 rounded-lg bg-transparent px-3 py-2 text-ink tabular outline-none"
        />
        {suffix && (
          <span aria-hidden className="pr-3 text-muted">
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Plain text input with the same look as NumberField. */
export function TextField({
  label,
  value,
  onChange,
  maxLength = 40,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-base font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 min-h-11 w-full rounded-lg border-2 border-border bg-surface px-3 py-2 text-ink focus:border-navy focus:outline-none"
      />
    </div>
  );
}
