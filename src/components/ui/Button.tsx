import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "highlight";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-navy text-surface hover:bg-navy-700",
  secondary: "border-2 border-navy bg-surface text-navy hover:bg-sky",
  highlight: "bg-highlight text-ink hover:bg-[#f5d24a]",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-6 text-base",
  sm: "min-h-10 px-4 text-sm",
};

type CommonProps = { variant?: Variant; size?: Size; className?: string; children: React.ReactNode };

type ButtonAsLink = CommonProps & { href: string } & Omit<React.ComponentProps<typeof Link>, "href" | "className">;
type ButtonAsButton = CommonProps & { href?: undefined } & Omit<React.ComponentProps<"button">, "className">;

/** Renders a Next.js Link when `href` is given, otherwise a <button>. */
export function Button(props: ButtonAsLink | ButtonAsButton) {
  const { variant = "primary", size = "md", className, children, ...rest } = props;
  const classes = cn(base, variants[variant], sizes[size], className);

  if (rest.href !== undefined) {
    return (
      <Link {...(rest as ButtonAsLink)} className={classes}>
        {children}
      </Link>
    );
  }
  const { type = "button", ...buttonProps } = rest as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button type={type} {...buttonProps} className={classes}>
      {children}
    </button>
  );
}
