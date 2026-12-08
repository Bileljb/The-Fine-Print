import { Calculator, Info, Lightbulb, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

type CalloutType = "tip" | "warning" | "math" | "info";

const styles: Record<CalloutType, { box: string; icon: React.ReactNode; label: string }> = {
  tip: {
    box: "border-money/40 bg-surface border-l-money",
    icon: <Lightbulb aria-hidden className="size-5 text-money" />,
    label: "Tip",
  },
  warning: {
    box: "border-alert/40 bg-surface border-l-alert",
    icon: <TriangleAlert aria-hidden className="size-5 text-alert" />,
    label: "Watch out",
  },
  math: {
    box: "border-navy/30 bg-paper border-l-navy border-dashed",
    icon: <Calculator aria-hidden className="size-5 text-navy" />,
    label: "The math",
  },
  info: {
    box: "border-sky bg-sky border-l-navy",
    icon: <Info aria-hidden className="size-5 text-navy" />,
    label: "Good to know",
  },
};

type CalloutProps = {
  type?: CalloutType;
  /** Overrides the default label ("Tip", "Watch out", ...). */
  title?: string;
  children: React.ReactNode;
  className?: string;
};

export function Callout({ type = "info", title, children, className }: CalloutProps) {
  const s = styles[type];
  return (
    <aside className={cn("my-6 rounded-card border border-l-4 p-4 sm:p-5", s.box, className)}>
      <p className="mb-1 flex items-center gap-2 font-hand text-xl text-ink">
        {s.icon}
        {title ?? s.label}
      </p>
      <div className="text-ink [&>*+*]:mt-3">{children}</div>
    </aside>
  );
}
