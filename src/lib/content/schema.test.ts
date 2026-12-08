import { describe, expect, it } from "vitest";
import { splitFrontmatter } from "./frontmatter";
import { articleFrontmatterSchema } from "./schema";

const valid = {
  title: "How Banks Make Money",
  seoTitle: "How Banks Make Money (Explained)",
  description: "x".repeat(150),
  slug: "how-banks-make-money",
  topic: "banking",
  keyword: "how banks make money",
  author: "bilel",
  publishedAt: "2026-12-01",
  updatedAt: "2026-12-01",
  factCheckedAt: "2026-12-01",
  heroImage: "/images/articles/how-banks-make-money/hero.webp",
  heroAlt: "Stick figure handing money to a bank",
  keyTakeaways: ["First takeaway here", "Second takeaway here", "Third takeaway here"],
  sources: [{ label: "FDIC rates", url: "https://www.fdic.gov/", year: 2026 }],
};

const errorPaths = (data: object) => {
  const r = articleFrontmatterSchema.safeParse(data);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("articleFrontmatterSchema", () => {
  it("accepts a valid article and fills defaults", () => {
    const r = articleFrontmatterSchema.parse(valid);
    expect(r.tags).toEqual([]);
    expect(r.youtubeId).toBeNull();
    expect(r.placeholder).toBe(false);
  });

  it.each([
    ["seoTitle", { seoTitle: "x".repeat(61) }],
    ["description", { description: "too short" }],
    ["slug", { slug: "Not A Slug" }],
    ["topic", { topic: "crypto" }],
    ["publishedAt", { publishedAt: "12/01/2026" }],
    ["keyTakeaways", { keyTakeaways: ["Only one takeaway"] }],
    ["sources", { sources: [] }],
    ["sources.0.year", { sources: [{ label: "FDIC", url: "https://www.fdic.gov/" }] }],
    ["sources.0.url", { sources: [{ label: "FDIC", url: "ftp://x.y", year: 2026 }] }],
  ])("rejects a bad %s", (path, patch) => {
    expect(errorPaths({ ...valid, ...patch })).toContain(path);
  });

  it("rejects updatedAt before publishedAt", () => {
    expect(errorPaths({ ...valid, updatedAt: "2026-11-01" })).toContain("updatedAt");
  });

  it("requires videoDuration when a video is linked", () => {
    expect(errorPaths({ ...valid, youtubeId: "dQw4w9WgXcQ" })).toContain("videoDuration");
  });
});

describe("splitFrontmatter", () => {
  it("separates YAML from the body (CRLF too)", () => {
    const { data, body } = splitFrontmatter('---\r\ntitle: "Hi"\r\n---\r\n\r\n## Body');
    expect(data).toEqual({ title: "Hi" });
    expect(body.trim()).toBe("## Body");
  });
});
