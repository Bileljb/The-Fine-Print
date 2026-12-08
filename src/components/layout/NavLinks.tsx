"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav } from "@/lib/site";
import { cn } from "@/lib/cn";

type NavLinksProps = {
  layout: "row" | "column";
  onNavigate?: () => void;
};

function isActive(pathname: string | null, href: string) {
  return pathname === href || (pathname?.startsWith(`${href}/`) ?? false);
}

/** Main navigation links, marking the current section with aria-current. */
export function NavLinks({ layout, onNavigate }: NavLinksProps) {
  const pathname = usePathname();
  return <NavList layout={layout} pathname={pathname} onNavigate={onNavigate} />;
}

/** Same links without the active state; used as the Suspense fallback. */
export function NavList({ layout, pathname = null, onNavigate }: NavLinksProps & { pathname?: string | null }) {
  return (
    <ul className={cn("flex", layout === "row" ? "items-center gap-1" : "flex-col gap-1")}>
      {mainNav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "block rounded-lg px-3 py-2 font-medium text-ink no-underline hover:bg-sky",
                layout === "column" && "text-lg",
                active && "bg-highlight hover:bg-highlight",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
