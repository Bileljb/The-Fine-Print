// Generates a 1200×630 placeholder hero image for an article until the real
// doodle is exported from the video.
// Usage: node scripts/make-placeholder-hero.mjs <slug> "<Title>"
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [slug, title] = process.argv.slice(2);
if (!slug || !title) {
  console.error('Usage: node scripts/make-placeholder-hero.mjs <slug> "<Title>"');
  process.exit(1);
}

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Greedy word wrap to ~24 characters per line.
const lines = [];
for (const word of title.split(" ")) {
  const last = lines.at(-1);
  if (last && (last + " " + word).length <= 24) lines[lines.length - 1] = last + " " + word;
  else lines.push(word);
}

const text = lines
  .map((l, i) => `<text x="80" y="${250 + i * 78}" font-size="66" font-weight="800" fill="#1A1F2B">${escape(l)}</text>`)
  .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FAF8F3"/>
  <rect x="24" y="24" width="1152" height="582" rx="24" fill="none" stroke="#E6E1D6" stroke-width="4" stroke-dasharray="14 10"/>
  <path d="M74 150 q160 -14 330 4" stroke="#FFE066" stroke-width="44" stroke-linecap="round" fill="none"/>
  <text x="84" y="164" font-family="Comic Sans MS, cursive" font-size="40" fill="#16324F">The Fine Print</text>
  <g font-family="Segoe UI, Arial, sans-serif">${text}</g>
  <g stroke="#1A1F2B" stroke-width="7" stroke-linecap="round" fill="none">
    <circle cx="980" cy="250" r="46"/>
    <path d="M980 296 v130 M980 330 l-70 50 M980 330 l80 -40 M980 426 l-55 95 M980 426 l55 95"/>
    <rect x="1050" y="250" width="70" height="44" rx="6" fill="#FFE066"/>
  </g>
  <text x="80" y="570" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="#5B6170">Placeholder image: replace with the doodle from the video</text>
</svg>`;

const out = path.join("public", "images", "articles", slug, "hero.webp");
fs.mkdirSync(path.dirname(out), { recursive: true });
await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(out);
console.log(`Wrote ${out}`);
