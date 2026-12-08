// Verifies WCAG AA contrast for every text/background pair used by the design tokens.
// Run: node scripts/check-contrast.mjs  (exits 1 if any pair fails)
const t = {
  paper: "#FAF8F3",
  surface: "#FFFFFF",
  ink: "#1A1F2B",
  navy: "#16324F",
  navy700: "#0F2439",
  highlight: "#FFE066",
  money: "#1F7A4C",
  alert: "#C0392B",
  muted: "#5B6170",
  border: "#E6E1D6",
  sky: "#E8F1FA",
};

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// [foreground, background, minimum ratio]
const pairs = [
  ["ink", "paper", 4.5],
  ["ink", "surface", 4.5],
  ["ink", "sky", 4.5],
  ["ink", "highlight", 4.5],
  ["muted", "paper", 4.5],
  ["muted", "surface", 4.5],
  ["muted", "sky", 4.5],
  ["navy", "paper", 4.5],
  ["navy", "surface", 4.5],
  ["navy", "sky", 4.5],
  ["navy", "highlight", 4.5],
  ["surface", "navy", 4.5],
  ["surface", "navy700", 4.5],
  ["paper", "navy700", 4.5],
  ["money", "paper", 4.5],
  ["money", "surface", 4.5],
  ["alert", "paper", 4.5],
  ["alert", "surface", 4.5],
  ["highlight", "navy700", 4.5],
];

let failed = 0;
for (const [fg, bg, min] of pairs) {
  const r = ratio(t[fg], t[bg]);
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${fg.padEnd(9)} on ${bg.padEnd(9)} ${r.toFixed(2)}:1`);
}
process.exit(failed ? 1 : 0);
