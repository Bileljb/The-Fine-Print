import Link from "next/link";
import { BadgeCheck, Clock, RefreshCw } from "lucide-react";
import type { Author } from "@/lib/content/schema";
import { formatDate } from "@/lib/format";

type BylineBarProps = {
  author: Author;
  reviewedBy: string | null;
  factCheckedAt: string;
  updatedAt: string;
  readingMinutes: number;
};

export function BylineBar({ author, reviewedBy, factCheckedAt, updatedAt, readingMinutes }: BylineBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border py-3 text-sm text-muted">
      <p>
        By{" "}
        <Link href={`/author/${author.key}`} className="font-semibold text-ink">
          {author.name}
        </Link>
        {reviewedBy && <> · Reviewed by {reviewedBy}</>}
      </p>
      <p className="flex items-center gap-1.5">
        <BadgeCheck aria-hidden className="size-4 text-money" />
        Fact-checked <time dateTime={factCheckedAt}>{formatDate(factCheckedAt)}</time>
      </p>
      <p className="flex items-center gap-1.5">
        <RefreshCw aria-hidden className="size-4" />
        Updated <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
      </p>
      <p className="flex items-center gap-1.5">
        <Clock aria-hidden className="size-4" />
        {readingMinutes} min read
      </p>
    </div>
  );
}
