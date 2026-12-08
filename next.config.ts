import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { loadLinkPatterns } from "./src/lib/glossary-patterns";
import { loadRedirects } from "./src/lib/redirects";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Published slugs never change; when one must, add a 301/308 to content/redirects.json (validated).
  async redirects() {
    return loadRedirects();
  },
  // Article share images render on first request and read the hero from public/, which isn't
  // part of a server function's files unless traced explicitly.
  outputFileTracingIncludes: {
    "/articles/[slug]/opengraph-image/[__metadata_id__]": ["./public/images/articles/**/*"],
  },
  images: {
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
