import { describe, expect, it } from "vitest";
import { rankTitleMatches } from "./useSearch";

describe("search ranking", () => {
  const entry = (title: string) => ({ type: "term" as const, title, description: "", url: `/${title}`, keywords: "" });
  it("puts the exact term, then prefix matches, ahead of other fuzzy matches", () => {
    const ranked = rankTitleMatches("apr", [
      entry("Penalty APR"),
      entry("Credit card APRs"),
      entry("APR (Annual percentage rate)"),
      entry("APRs explained"),
    ]);
    expect(ranked.map((e) => e.title)).toEqual([
      "APR (Annual percentage rate)",
      "APRs explained",
      "Penalty APR",
      "Credit card APRs",
    ]);
  });
});
