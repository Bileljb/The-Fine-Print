import { notFound } from "next/navigation";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { getTool } from "@/lib/tools";

// See app/articles/[slug]/opengraph-image.tsx: generateImageMetadata is what gets this prerendered.
export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const tool = getTool((await params).slug);
  if (!tool) return [];
  return [{ id: "og", alt: `${tool.name}: ${tool.blurb}`, size: OG_SIZE, contentType: "image/png" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const tool = getTool((await params).slug);
  if (!tool) notFound();
  return renderOgImage({ title: tool.name, eyebrow: "Free calculator" });
}
