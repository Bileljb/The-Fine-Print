import { cn } from "@/lib/cn";

/** Highlighter effect: a skewed yellow stroke behind key words. */
export function Mark({ children, className }: { children: React.ReactNode; className?: string }) {
  return <mark className={cn("mark", className)}>{children}</mark>;
}
