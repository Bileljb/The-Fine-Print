import { Construction } from "lucide-react";

const ARTICLE_MESSAGE =
  "This page shows the layout only. The real article, numbers and sources will replace it when the video's script is added.";

/** Shown on content with `placeholder: true`; those pages are also noindexed. */
export function PlaceholderBanner({ message = ARTICLE_MESSAGE }: { message?: string }) {
  return (
    <p className="mb-6 flex items-start gap-2 rounded-card border-2 border-dashed border-alert/60 bg-surface p-4 text-base text-ink">
      <Construction aria-hidden className="mt-0.5 size-5 shrink-0 text-alert" />
      <span>
        <strong>Draft placeholder.</strong> {message}
      </span>
    </p>
  );
}
