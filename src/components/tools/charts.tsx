"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Categorical slots in fixed order (validated: adjacent CVD ΔE ≥ 9.1, normal-vision ΔE ≥ 19.6 on
 * the white card surface). Slots 3–5 sit below 3:1 contrast, so every chart ships a legend and a
 * table view. Never cycle: past 8 series, fold into "Other".
 */
export const SERIES_COLORS = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#6250d6", "#e34948"];

const DEFAULT_WIDTH = 640;
const H = 260;

/**
 * The SVG is drawn at its container's real pixel width, so text stays 12px on phones
 * instead of being scaled down with a fixed viewBox. 640 is used until it's measured.
 */
function useChartWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, Math.round(entry.contentRect.width))));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}
const PAD = { top: 16, right: 16, bottom: 28, left: 56 };
const GRID = "#E6E1D6";
const AXIS_TEXT = "#5B6170";

/**
 * Tooltip beside the hovered point, on whichever side has more room, never wider than that
 * room (long names wrap), so it can't push the page wider on a phone.
 */
function tooltipPosition(px: number, width: number): React.CSSProperties {
  const gap = 12;
  return px < width / 2
    ? { left: px + gap, maxWidth: width - px - gap * 2 }
    : { right: width - px + gap, maxWidth: px - gap * 2 };
}

/** "Nice" axis maximum and tick step for 4–5 ticks. */
function niceScale(max: number): { max: number; step: number } {
  if (max <= 0) return { max: 1, step: 0.25 };
  const rough = max / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= rough)!;
  return { max: Math.ceil(max / step) * step, step };
}

function Legend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink">
      {items.map((s) => (
        <li key={s.name} className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-1 w-4 rounded-full" style={{ background: s.color }} />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

export type LineSeries = { name: string; color: string; values: number[] };

/** Balance-over-time line chart with a crosshair tooltip. Values are indexed by month. */
export function LineChart({
  series,
  label,
  formatY,
  formatX,
}: {
  series: LineSeries[];
  /** Accessible description of what the chart shows. */
  label: string;
  formatY: (v: number) => string;
  formatX: (i: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [boxRef, W] = useChartWidth();
  const length = Math.max(...series.map((s) => s.values.length));
  const lastIndex = Math.max(1, length - 1);
  const { max, step } = niceScale(Math.max(...series.flatMap((s) => s.values)));
  const x = (i: number) => PAD.left + (i / lastIndex) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const yTicks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  // Year ticks, thinned to the space available so labels never collide (~72px each).
  const years = Math.floor(lastIndex / 12);
  const maxTicks = Math.max(2, Math.floor((W - PAD.left - PAD.right) / 72));
  const every = Math.max(1, Math.ceil(years / maxTicks));
  const xTicks = Array.from({ length: Math.floor(years / every) + 1 }, (_, k) => k * every * 12);

  function onMove(e: React.PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - box.left) / box.width;
    setHover(Math.min(lastIndex, Math.max(0, Math.round(ratio * lastIndex))));
  }

  return (
    <figure className="m-0">
      <Legend items={series} />
      <div ref={boxRef} className="relative mt-2">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-auto w-full overflow-visible">
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />
              <text x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={12} fill={AXIS_TEXT}>
                {formatY(t)}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={t} x={x(t)} y={H - 8} textAnchor="middle" fontSize={12} fill={AXIS_TEXT}>
              {formatX(t)}
            </text>
          ))}
          {series.map((s) => (
            <path
              key={s.name}
              d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("")}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} stroke={AXIS_TEXT} strokeWidth={1} />
              {series.map((s) => {
                const v = s.values[Math.min(hover, s.values.length - 1)];
                return (
                  <circle key={s.name} cx={x(hover)} cy={y(v)} r={5} fill={s.color} stroke="#fff" strokeWidth={2} />
                );
              })}
            </g>
          )}
          {/* Hit area larger than the lines */}
          <rect
            x={PAD.left}
            y={0}
            width={W - PAD.left - PAD.right}
            height={H}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-lg border border-border bg-surface px-3 py-2 text-sm shadow-md"
            style={{
              ...tooltipPosition(x(hover), W),
            }}
          >
            <p className="font-semibold text-ink">{formatX(hover)}</p>
            {series.map((s) => (
              <p key={s.name} className="flex items-start gap-1.5 text-ink tabular">
                <span
                  aria-hidden
                  className="mt-1.5 inline-block size-2 shrink-0 rounded-full"
                  style={{ background: s.color }}
                />
                {s.name}: {formatY(s.values[Math.min(hover, s.values.length - 1)])}
              </p>
            ))}
          </div>
        )}
      </div>
    </figure>
  );
}

export type StackedBar = { key: string; label: string; segments: { series: string; value: number }[] };

/** Stacked bars (one per date), segments colored by series, with a per-bar tooltip. */
export function StackedBars({
  bars,
  seriesOrder,
  label,
  formatY,
}: {
  bars: StackedBar[];
  /** Series names in fixed color order. */
  seriesOrder: string[];
  label: string;
  formatY: (v: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [boxRef, W] = useChartWidth();
  const clipBase = useId().replace(/:/g, "");
  const color = (name: string) => SERIES_COLORS[seriesOrder.indexOf(name) % SERIES_COLORS.length];
  const totals = bars.map((b) => b.segments.reduce((s, x) => s + x.value, 0));
  const { max, step } = niceScale(Math.max(0, ...totals));
  const innerW = W - PAD.left - PAD.right;
  const slot = innerW / Math.max(1, bars.length);
  const barW = Math.min(48, slot * 0.6);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const yTicks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const labelEvery = Math.max(1, Math.ceil(bars.length / Math.max(1, Math.floor(innerW / 56))));
  const GAP = 2; // surface gap between stacked segments

  return (
    <figure className="m-0">
      <Legend items={seriesOrder.map((name) => ({ name, color: color(name) }))} />
      <div ref={boxRef} className="relative mt-2">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-auto w-full overflow-visible">
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke={GRID} strokeWidth={1} />
              <text x={PAD.left - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={12} fill={AXIS_TEXT}>
                {formatY(t)}
              </text>
            </g>
          ))}
          {bars.map((b, i) => {
            const cx = PAD.left + slot * i + slot / 2;
            const top = y(totals[i]);
            const clipId = `${clipBase}-${i}`;
            let acc = 0;
            return (
              <g key={b.key}>
                {/* Rounds only the top of the whole stack (4px), anchored square to the baseline. */}
                <clipPath id={clipId}>
                  <path
                    d={`M${cx - barW / 2},${y(0)} V${top + 4} Q${cx - barW / 2},${top} ${cx - barW / 2 + 4},${top} H${cx + barW / 2 - 4} Q${cx + barW / 2},${top} ${cx + barW / 2},${top + 4} V${y(0)} Z`}
                  />
                </clipPath>
                <g clipPath={`url(#${clipId})`} opacity={hover === null || hover === i ? 1 : 0.55}>
                  {b.segments.map((s, k) => {
                    const bottom = y(acc);
                    acc += s.value;
                    const top = y(acc);
                    const gap = k < b.segments.length - 1 ? GAP : 0; // gap above every segment but the top one
                    return (
                      <rect
                        key={s.series}
                        x={cx - barW / 2}
                        y={top + gap}
                        width={barW}
                        height={Math.max(0, bottom - top - gap)}
                        fill={color(s.series)}
                      />
                    );
                  })}
                </g>
                {i % labelEvery === 0 && (
                  <text x={cx} y={H - 8} textAnchor="middle" fontSize={12} fill={AXIS_TEXT}>
                    {b.label}
                  </text>
                )}
                {/* Hit target: the full column, not just the bar */}
                <rect
                  x={cx - slot / 2}
                  y={PAD.top}
                  width={slot}
                  height={H - PAD.top - PAD.bottom}
                  fill="transparent"
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-lg border border-border bg-surface px-3 py-2 text-sm shadow-md"
            style={{
              ...tooltipPosition(PAD.left + slot * hover + slot / 2, W),
            }}
          >
            <p className="font-semibold text-ink">{bars[hover].label}</p>
            {bars[hover].segments.map((s) => (
              <p key={s.series} className="flex items-start gap-1.5 text-ink tabular">
                <span
                  aria-hidden
                  className="inline-block size-2 rounded-full"
                  style={{ background: color(s.series) }}
                />
                {s.series}: {formatY(s.value)}
              </p>
            ))}
            <p className="mt-1 border-t border-border pt-1 font-semibold text-ink tabular">
              Total: {formatY(totals[hover])}
            </p>
          </div>
        )}
      </div>
    </figure>
  );
}
