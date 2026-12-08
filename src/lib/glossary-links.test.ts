import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import { isAcronym, termPatterns } from "./glossary-patterns";
import remarkGlossaryLinks from "./remark/glossary-links.mjs";

const terms = [
  { slug: "apr", term: "APR", aliases: ["APRs", "annual percentage rate"], definition: "APR def" },
  { slug: "overdraft-fee", term: "Overdraft fee", aliases: ["overdraft fees", "overdraft"], definition: "OD def" },
  { slug: "overdraft-protection", term: "Overdraft protection", aliases: [], definition: "ODP def" },
  { slug: "fdic-insurance", term: "FDIC insurance", aliases: ["FDIC-insured", "FDIC"], definition: "FDIC def" },
];
const patterns = terms.flatMap(termPatterns);

type Node = { type: string; url?: string; value?: string; children?: Node[] };

/** Runs the plugin on MDX and returns [linked text, url] pairs in document order. */
function links(mdx: string, path = "content/articles/x.mdx", include = ["content/articles"]) {
  const processor = unified().use(remarkParse).use(remarkMdx).use(remarkGlossaryLinks, { patterns, include });
  const tree = processor.runSync(processor.parse(mdx), { path }) as unknown as Node;
  const found: [string, string][] = [];
  const walk = (n: Node) => {
    if (n.type === "link" && n.url?.startsWith("/glossary/")) found.push([n.children?.[0]?.value ?? "", n.url]);
    n.children?.forEach(walk);
  };
  walk(tree);
  return found;
}

describe("termPatterns", () => {
  it("treats all-caps words as case-sensitive acronyms", () => {
    expect(isAcronym("APR")).toBe(true);
    expect(isAcronym("APRs")).toBe(true);
    expect(isAcronym("Overdraft")).toBe(false);
  });
});

describe("remark glossary links", () => {
  it("links only the first mention of each term", () => {
    expect(links("Your APR is high. The APR again, and an overdraft. Another overdraft.")).toEqual([
      ["APR", "/glossary/apr"],
      ["overdraft", "/glossary/overdraft-fee"],
    ]);
  });

  it("prefers the longer phrase at the same position", () => {
    expect(links("Ask about overdraft protection first.")).toEqual([
      ["overdraft protection", "/glossary/overdraft-protection"],
    ]);
    expect(links("Is it FDIC-insured?")).toEqual([["FDIC-insured", "/glossary/fdic-insurance"]]);
  });

  it("matches whole words only, and acronyms only in capitals", () => {
    expect(links("An apron, a sapr and the aprs.")).toEqual([]);
    expect(links("Compare the annual percentage rate.")).toEqual([["annual percentage rate", "/glossary/apr"]]);
  });

  it("skips headings, existing links, code and math components", () => {
    const mdx = [
      "## What is an APR?",
      "",
      "See [the APR guide](/x) and `APR`.",
      "",
      '<MathBreakdown title="t"><Step label="a">24% APR</Step></MathBreakdown>',
      "",
      "Finally the APR.",
    ].join("\n");
    expect(links(mdx)).toEqual([["APR", "/glossary/apr"]]);
  });

  it("links inside callouts and lists", () => {
    expect(links('<Callout type="tip">Watch your APR.</Callout>\n\n- an overdraft fee')).toEqual([
      ["APR", "/glossary/apr"],
      ["overdraft fee", "/glossary/overdraft-fee"],
    ]);
  });

  it("never links a glossary page to itself", () => {
    const include = ["content/glossary"];
    expect(links("APR and overdraft.", "content/glossary/apr.mdx", include)).toEqual([
      ["overdraft", "/glossary/overdraft-fee"],
    ]);
  });

  it("leaves files outside `include` alone (e.g. legal pages)", () => {
    expect(links("APR", "content/pages/terms.mdx")).toEqual([]);
  });

  it("handles Windows paths", () => {
    expect(links("APR", "C:\\site\\content\\articles\\x.mdx")).toEqual([["APR", "/glossary/apr"]]);
  });
});
