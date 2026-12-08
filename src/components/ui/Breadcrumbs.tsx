import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd } from "@/lib/structured-data";

export type Crumb = { label: string; href?: string };

/** Home › Topic › Page. The last crumb is the current page and is not linked. Also emits BreadcrumbList data. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const crumbs: Crumb[] = [{ label: "Home", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <JsonLd data={breadcrumbLd(crumbs)} />
      <ol className="flex flex-wrap items-center gap-1">
        {crumbs.map((c, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1">
              {isLast || !c.href ? (
                <span aria-current={isLast ? "page" : undefined} className="text-ink">
                  {c.label}
                </span>
              ) : (
                <Link href={c.href} className="text-muted hover:text-navy">
                  {c.label}
                </Link>
              )}
              {!isLast && <ChevronRight aria-hidden className="size-4" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
