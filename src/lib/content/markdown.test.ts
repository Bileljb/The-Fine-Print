import { describe, expect, it } from "vitest";
import {
  countWords,
  extractHeadings,
  extractImages,
  firstParagraph,
  footnoteRefs,
  keywordIssues,
  readingMinutes,
  toPlainText,
} from "./markdown";

describe("toPlainText", () => {
  it("strips JSX, links and emphasis but keeps the words", () => {
    expect(toPlainText("Why <Mark>banks</Mark> **love** [your money](https://x.y)")).toBe("Why banks love your money");
  });
});

describe("extractHeadings", () => {
  it("returns H2/H3 with github-slugger ids", () => {
    const body = "## Where the money goes\n\ntext\n\n### The 0.4% problem\n\n#### Too deep";
    expect(extractHeadings(body)).toEqual([
      { depth: 2, text: "Where the money goes", id: "where-the-money-goes" },
      { depth: 3, text: "The 0.4% problem", id: "the-04-problem" },
    ]);
  });

  it("de-duplicates ids the way rehype-slug does", () => {
    const ids = extractHeadings("## Fees\n\n## Fees").map((h) => h.id);
    expect(ids).toEqual(["fees", "fees-1"]);
  });

  it("ignores # lines inside code fences", () => {
    expect(extractHeadings("```\n## not a heading\n```\n## Real")).toEqual([{ depth: 2, text: "Real", id: "real" }]);
  });

  it("slugs headings that contain JSX by their visible text", () => {
    expect(extractHeadings("## How <Mark>overdraft</Mark> fees work")[0].id).toBe("how-overdraft-fees-work");
  });
});

describe("reading time", () => {
  it("counts words, not markup", () => {
    expect(countWords('<Stat value="$12B" label="x" />\n\nOne two three.')).toBe(3);
  });

  it("is at least one minute", () => {
    expect(readingMinutes("Short.")).toBe(1);
  });

  it("rounds up at 225 words per minute", () => {
    expect(readingMinutes(Array(226).fill("word").join(" "))).toBe(2);
  });
});

describe("footnoteRefs", () => {
  it("finds every <Footnote n={N} />", () => {
    expect(footnoteRefs("a<Footnote n={1} /> b<Footnote n={ 3 }/>")).toEqual([1, 3]);
  });
});

describe("keywordIssues", () => {
  const base = {
    keyword: "Buy now, pay later",
    title: "How Buy Now, Pay Later Really Works",
    seoTitle: "How BNPL Works",
    description: "Pay in 4 sounds free. Here's how buy now pay later companies make money.",
    slug: "how-buy-now-pay-later-works",
    body: "<Stat value=\"1\" label=\"x\" />\n\nIntro: buy now, pay later is everywhere.\n\n## Why buy-now-pay-later is free\n\ntext",
  };

  it("passes when the keyword is everywhere it should be (ignoring case and punctuation)", () => {
    expect(keywordIssues(base)).toEqual([]);
  });

  it("lists every place the keyword is missing", () => {
    expect(
      keywordIssues({ ...base, title: "Pay later", seoTitle: "x", description: "x", slug: "bnpl", body: "Intro.\n\n## Other" }),
    ).toEqual(["title / seoTitle", "description", "slug", "first paragraph", "an H2 heading"]);
  });

  it("finds the first prose paragraph, not a component or heading", () => {
    expect(firstParagraph('<Mark>x</Mark>\n\n## H\n\n- list\n\nReal text here.')).toBe("Real text here.");
  });
});

describe("extractImages", () => {
  it("finds Markdown images with their alt text", () => {
    const body = '![A doodle of a bank](/images/a.webp "Caption")\n\ntext\n\n![](/images/c.webp)';
    expect(extractImages(body)).toEqual([
      { alt: "A doodle of a bank", src: "/images/a.webp" },
      { alt: "", src: "/images/c.webp" },
    ]);
  });
});
