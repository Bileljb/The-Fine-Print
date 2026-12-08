import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { site } from "./site";

export const OG_SIZE = { width: 1200, height: 630 };

const fontDir = path.join(process.cwd(), "assets", "fonts");
const fonts = [
  { name: "Patrick Hand", data: fs.readFileSync(path.join(fontDir, "PatrickHand-Regular.ttf")), weight: 400 as const },
  { name: "Inter", data: fs.readFileSync(path.join(fontDir, "Inter-ExtraBold.ttf")), weight: 800 as const },
];

const host = new URL(site.url).host;

/**
 * next/og can't decode WebP, so local images are converted to a PNG data URI.
 * "use cache": sharp's async I/O is uncached I/O under Cache Components, which would
 * otherwise stop the image from being prerendered (and fail at request time).
 */
async function imageDataUri(publicPath: string, width: number, height: number): Promise<string> {
  "use cache";
  const png = await sharp(path.join(process.cwd(), "public", publicPath))
    .resize(width, height, { fit: "cover" })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

type OgInput = {
  title: string;
  eyebrow?: string;
  /** Public path of the doodle hero (e.g. /images/articles/x/hero.webp). */
  heroImage?: string;
};

/** Brand share image: Patrick Hand title on paper, highlighter accent, navy footer. */
export async function renderOgImage({ title, eyebrow, heroImage }: OgInput): Promise<ImageResponse> {
  const heroW = 480;
  const heroH = 252; // keeps the 1200×630 hero's proportions
  const hero = heroImage ? await imageDataUri(heroImage, heroW, heroH) : null;
  const titleSize = title.length > 60 ? 64 : title.length > 36 ? 76 : 92;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#FAF8F3" }}>
      <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "48px 64px", gap: 48 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
          {eyebrow && (
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                background: "#FFE066",
                borderRadius: "8px 18px 10px 20px",
                padding: "6px 18px",
                fontFamily: "Inter",
                fontSize: 26,
                color: "#1A1F2B",
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              {eyebrow}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontFamily: "Patrick Hand",
              fontSize: titleSize,
              lineHeight: 1.08,
              color: "#1A1F2B",
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", width: 220, height: 14, background: "#FFE066", borderRadius: 8 }} />
        </div>
        {hero && (
          // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
          <img
            src={hero}
            width={heroW}
            height={heroH}
            alt=""
            style={{ borderRadius: 20, border: "3px solid #E6E1D6" }}
          />
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#0F2439",
          padding: "22px 64px",
        }}
      >
        <div style={{ display: "flex", fontFamily: "Patrick Hand", fontSize: 40, color: "#FAF8F3" }}>
          The&nbsp;<span style={{ color: "#FFE066" }}>Fine Print</span>
        </div>
        <div style={{ display: "flex", fontFamily: "Inter", fontSize: 24, color: "#FAF8F3" }}>{host}</div>
      </div>
    </div>,
    { ...OG_SIZE, fonts: fonts.map((f) => ({ ...f, style: "normal" as const })) },
  );
}
