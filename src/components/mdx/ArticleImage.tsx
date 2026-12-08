import path from "node:path";
import Image from "next/image";
import sharp from "sharp";

/**
 * Reads an image's real size so next/image can reserve its space (no layout shift).
 * "use cache": sharp's async I/O is uncached I/O under Cache Components.
 */
async function imageSize(publicPath: string): Promise<{ width: number; height: number }> {
  "use cache";
  const { width = 1200, height = 630 } = await sharp(path.join(process.cwd(), "public", publicPath)).metadata();
  return { width, height };
}

/**
 * Markdown images in articles: ![alt](/images/... "optional caption").
 * The build checks that each one has alt text and that the file exists in public/.
 */
export async function ArticleImage({ src = "", alt = "", title }: { src?: string; alt?: string; title?: string }) {
  const { width, height } = await imageSize(src);
  return (
    <figure className="my-8">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 1024px) 720px, 100vw"
        className="w-full rounded-card border border-border"
      />
      {title && <figcaption className="mt-2 text-center text-sm text-muted">{title}</figcaption>}
    </figure>
  );
}
