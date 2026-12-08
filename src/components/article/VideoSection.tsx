import { site } from "@/lib/site";
import { YouTubeIcon } from "@/components/layout/YouTubeIcon";
import { LiteYouTube } from "./LiteYouTube";

/** The companion video, or a note pointing to the channel while the video isn't linked yet. */
export function VideoSection({ youtubeId, title }: { youtubeId: string | null; title: string }) {
  return (
    <section aria-labelledby="video-heading" className="my-8">
      <h2 id="video-heading" className="sr-only">
        Watch the video
      </h2>
      {youtubeId ? (
        <LiteYouTube id={youtubeId} title={title} />
      ) : (
        <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-card border border-dashed border-navy/40 bg-surface p-6 text-center">
          <YouTubeIcon className="size-10 text-alert" />
          <p className="font-hand text-2xl text-navy">The video for this article is coming soon.</p>
          <a href={site.youtubeUrl} target="_blank" rel="noopener" className="font-semibold">
            Watch The Fine Print on YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      )}
    </section>
  );
}
