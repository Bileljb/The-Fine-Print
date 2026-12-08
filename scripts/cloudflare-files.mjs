// Runs after `next build` (static export). Writes Cloudflare's _redirects and _headers into out/.
// Redirects come from content/redirects.json (validated by next.config.ts at build time).
import fs from "node:fs";
import path from "node:path";

const out = path.join(process.cwd(), "out");
const redirects = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "redirects.json"), "utf8"));

const lines = redirects.map((r) => {
  const status = r.permanent === false ? 302 : 301;
  const src = r.source.endsWith("/") ? r.source : `${r.source}/`;
  const dst = r.destination.endsWith("/") ? r.destination : `${r.destination}/`;
  return `${r.source} ${dst} ${status}\n${src} ${dst} ${status}`;
});
fs.writeFileSync(path.join(out, "_redirects"), lines.join("\n") + (lines.length ? "\n" : ""));

// Extensionless metadata files need an explicit content type.
fs.writeFileSync(
  path.join(out, "_headers"),
  ["/opengraph-image", "  Content-Type: image/png", "", "/_next/static/*", "  Cache-Control: public, max-age=31536000, immutable", ""].join("\n"),
);
console.log(`cloudflare-files: ${redirects.length} redirect(s), _headers written`);
