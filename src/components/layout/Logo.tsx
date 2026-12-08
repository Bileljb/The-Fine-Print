import Link from "next/link";

/** Hand-lettered wordmark: "The Fine Print" with the highlighter on "Fine Print". */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      href="/"
      className={`font-hand text-2xl leading-none whitespace-nowrap no-underline sm:text-3xl ${onDark ? "text-surface" : "text-ink"}`}
    >
      The <span className={onDark ? "text-highlight" : "mark"}>Fine Print</span>
    </Link>
  );
}
