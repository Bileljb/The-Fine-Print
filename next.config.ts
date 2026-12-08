import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { loadLinkPatterns } from "./src/lib/glossary-patterns";
import { loadRedirects } from "./src/lib/redirects";

// Redirects are served by Cloudflare (out/_redirects, written after the build).
// Loading them here still validates content/redirects.json on every build.
loadRedirects();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    unoptimized: true,
    // Lite YouTube facade thumbnails.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
};

// Plugins are given by name so Turbopack can load them (functions can't cross into Rust).
const withMDX = createMDX({
  options: {
    remarkPlugins: [
      "remark-frontmatter",
      "remark-gfm",
      // Lets a Markdown image stand alone as a <figure> instead of sitting inside a <p>.
      "remark-unwrap-images",
      // Links the first mention of each glossary term. A local plugin needs an absolute path
      // (plugins are require.resolve()d from the MDX loader's folder), and options must be serializable.
      [
        path.join(process.cwd(), "src", "lib", "remark", "glossary-links.mjs"),
        { patterns: loadLinkPatterns(), include: ["content/articles/", "content/topics/", "content/glossary/"] },
      ],
    ],
    rehypePlugins: ["rehype-slug"],
  },
});

export default withMDX(nextConfig);
