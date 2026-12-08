import { site } from "@/lib/site";

/** Link to the channel, so the URL lives only in src/lib/site.ts. */
export function YouTubeLink({ children }: { children: React.ReactNode }) {
  return (
    <a href={site.youtubeUrl} target="_blank" rel="noopener">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
