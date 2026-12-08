const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** $1,234.56 */
export function money(dollars: number): string {
  return usd.format(dollars);
}

/** $1,235 (for big headline numbers) */
export function moneyWhole(dollars: number): string {
  return usdWhole.format(dollars);
}

export function moneyCents(cents: number): string {
  return usd.format(cents / 100);
}

/** 27 -> "2 years, 3 months" */
export function duration(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (y) parts.push(`${y} ${y === 1 ? "year" : "years"}`);
  if (m || !y) parts.push(`${m} ${m === 1 ? "month" : "months"}`);
  return parts.join(", ");
}

/**
 * Parses what someone typed into a money or percent field: "$1,200.50" -> 1200.5.
 * Returns null for empty or invalid input.
 */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[$,%\s]/g, "");
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** "2026-12-05" -> "Sat, Dec 5" (UTC so the day never shifts). */
export function shortDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
