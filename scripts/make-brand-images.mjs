// Renders the brand mark (highlighted "FP" in Patrick Hand) to:
//   public/logo.png       512×512  Organization logo in structured data
//   src/app/icon.png      512×512  favicon (Next.js file convention)
//   src/app/apple-icon.png 180×180 iOS home screen
// Usage: node scripts/make-brand-images.mjs
import fs from "node:fs";
import { createElement as h } from "react";
import { ImageResponse } from "next/og.js";

const font = fs.readFileSync("assets/fonts/PatrickHand-Regular.ttf");

async function render(size, out) {
  const s = size / 512;
  const element = h(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#16324F",
        borderRadius: 96 * s,
      },
    },
    h(
      "div",
      {
        style: {
          display: "flex",
          background: "#FFE066",
          borderRadius: `${30 * s}px ${70 * s}px ${40 * s}px ${80 * s}px`,
          padding: `${4 * s}px ${44 * s}px ${20 * s}px`,
          transform: "rotate(-4deg)",
          fontFamily: "Patrick Hand",
          fontSize: 260 * s,
          lineHeight: 1,
          color: "#1A1F2B",
        },
      },
      "FP",
    ),
  );
  const res = new ImageResponse(element, {
    width: size,
    height: size,
    fonts: [{ name: "Patrick Hand", data: font, weight: 400, style: "normal" }],
  });
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  console.log(`Wrote ${out}`);
}

await render(512, "public/logo.png");
await render(512, "src/app/icon.png");
await render(180, "src/app/apple-icon.png");
