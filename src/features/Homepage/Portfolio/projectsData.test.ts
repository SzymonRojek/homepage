import { describe, expect, it } from "vitest";
import { projectsHeadline } from "./projectsData";

describe("projectsHeadline", () => {
  it("reads as two sentences: built first, then tested", () => {
    expect(projectsHeadline.map(({ text }) => text)).toEqual([
      "Built in my own time",
      "Tested like production",
    ]);
  });

  // Each sentence takes its side's colour whole: code, then testing.
  it("gives the first sentence to code and the second to testing", () => {
    expect(projectsHeadline.map(({ side }) => side)).toEqual(["code", "test"]);
  });

  // No word is picked out of a sentence any more (2026-11-30).
  it("carries a sentence and its side, nothing else", () => {
    for (const sentence of projectsHeadline) {
      expect(Object.keys(sentence).sort()).toEqual(["side", "text"]);
    }
  });

  // No big heading on the page ends in a full stop.
  it("has no full stop", () => {
    for (const { text } of projectsHeadline) {
      expect(text).not.toMatch(/\.$/);
    }
  });
});
