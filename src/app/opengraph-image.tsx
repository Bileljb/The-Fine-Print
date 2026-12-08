export const dynamic = "force-static";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

// Default share image for every page that doesn't have its own.
export const alt = `${site.name}: ${site.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ title: site.mission, eyebrow: "How money really works" });
}
