import Link from "next/link";
import { cn } from "@/lib/cn";

type CardProps = {
  title: string;
  /** When set, the whole card becomes clickable via a stretched link on the title. */
  href?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  headingLevel?: "h2" | "h3";
  children?: React.ReactNode;
  className?: string;
};

export function Card({ title, href, eyebrow, icon, headingLevel: Heading = "h3", children, className }: CardProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-2 rounded-card border border-border bg-surface p-5",
        href && "transition-colors focus-within:border-navy hover:border-navy",
        className,
      )}
    >
      {icon && <div className="text-navy">{icon}</div>}
      {eyebrow && <p className="text-sm font-semibold tracking-wide text-muted uppercase">{eyebrow}</p>}
      <Heading className="text-xl leading-snug font-bold text-ink">
        {href ? (
          <Link href={href} className="text-ink no-underline after:absolute after:inset-0 hover:underline">
            {title}
          </Link>
        ) : (
          title
        )}
      </Heading>
      {children && <div className="text-base text-muted">{children}</div>}
    </div>
  );
}
