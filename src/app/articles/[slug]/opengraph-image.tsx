import { notFound } from "next/navigation";
import { getArticle } from "@/lib/content/articles";
import { OG_SIZE, renderOgImage } from "@/lib/og";
import { getTopic } from "@/lib/topics";

// generateImageMetadata (rather than a single default image) is what lets Next.js
// prerender this image for every article slug at build time, and it carries the alt text.
// The docs type params as a plain object, but Next 16 passes a Promise here; awaiting handles both.
export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return [];
  return [{ id: "og", alt: article.heroAlt, size: OG_SIZE, contentType: "image/png" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return renderOgImage({
    title: article.title,
    eyebrow: getTopic(article.topic).title,
    heroImage: article.heroImage,
  });
}
