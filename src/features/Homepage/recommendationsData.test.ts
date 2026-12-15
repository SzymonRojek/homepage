import { describe, expect, it } from "vitest";
import {
  recommendations,
  recommendationsButtons,
  recommendationsFeatured,
  recommendationsLead,
  recommendationsTitle,
} from "./recommendationsData";

// Spaces collapse in HTML, so a double space in the original is one word gap.
const words = (text: string) => text.replace(/\s+/g, " ");

describe("recommendations", () => {
  it.each(recommendations)(
    "marks words that are in $name's full text, word for word",
    ({ fullText, highlight }) => {
      expect(fullText.join("\n\n")).toContain(highlight);
    },
  );

  it.each(recommendations)(
    "pulls $name's quote word for word from the full text",
    ({ fullText, pullQuote }) => {
      // Whole sentences, uncut: a "…" on a card read as clipped text.
      expect(pullQuote).not.toContain("…");
      expect(pullQuote).toMatch(/[.!]$/);
      expect(words(fullText.join(" "))).toContain(words(pullQuote));
    },
  );

  it.each(recommendations)(
    "keeps $name's text one paragraph per string",
    ({ fullText }) => {
      for (const paragraph of fullText) {
        expect(paragraph.trim()).toBe(paragraph);
        expect(paragraph).not.toContain("\n");
      }
    },
  );

  it("marks a different phrase and pulls a different quote in each card", () => {
    for (const key of ["highlight", "pullQuote"] as const) {
      const values = recommendations.map((item) => item[key]);
      expect(new Set(values).size).toBe(recommendations.length);
    }
  });

  it("gives each card an id of its own, made from the name", () => {
    const ids = recommendations.map(({ id }) => id);

    expect(new Set(ids).size).toBe(recommendations.length);
    for (const { id, name } of recommendations) {
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(id).toBe(name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
    }
  });

  it("keeps all nine, newest first", () => {
    expect(recommendations).toHaveLength(9);
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const order = recommendations.map(({ date }) => {
      const [month, year] = date.split(" ");
      return Number(year) * 12 + months.indexOf(month);
    });
    expect(order).toEqual([...order].sort((a, b) => b - a));
  });

  it("shows Sushant's, David's and John's cards first", () => {
    const names = recommendationsFeatured.map(
      (featured) => recommendations.find(({ id }) => id === featured)?.name,
    );
    expect(names).toEqual(["Sushant Gupta", "David Puttock", "John Burrows"]);
  });

  it("titles the section with how many wrote, in words, and that every word is theirs", () => {
    expect(
      `${recommendationsTitle.start}${recommendationsTitle.highlight}`,
    ).toBe("Nine colleagues, in their own words");
    // The number is a word counted from the list: up to twenty there is
    // one for it.
    expect(recommendations.length).toBeLessThanOrEqual(20);
  });

  it("gives Jim's card his write-ups, the concrete line of his", () => {
    const jim = recommendations.find(({ name }) => name === "Jim Grinsfelder");

    expect(jim?.pullQuote).toBe(
      "His write-ups included everything needed to reproduce the conditions and defects he was reporting.",
    );
    expect(jim?.highlight).toBe(
      "you will be fortunate if you get to work with him",
    );
  });

  it("words each card's button short and plain", () => {
    expect(recommendationsButtons.readMore).toBe("Read more");
    expect(recommendationsButtons.readLess).toBe("Show less");
    // "Show all references" went on 2026-12-13 with the page of their own.
    expect(Object.keys(recommendationsButtons)).toEqual([
      "readMore",
      "readLess",
    ]);
  });

  // The page's lead says who wrote them. It counts none of them (the user,
  // 2026-12-13), so what it has to stay true to is the roles themselves:
  // every kind of person it names is one in the list.
  it("leads the page with who wrote them, each kind one in the list", () => {
    const roles = recommendations.map(({ role }) => role.toLowerCase());

    for (const kind of [
      "test engineer",
      "solution architect",
      "sql developer",
      "database engineer",
    ]) {
      expect(recommendationsLead.toLowerCase()).toContain(kind);
      expect(roles.some((role) => role.includes(kind))).toBe(true);
    }
    // No count in it, so the words can't go stale when one is added.
    expect(recommendationsLead).not.toMatch(
      /\d|\b(two|three|four|five|nine)\b/i,
    );
    // One short sentence, in the page's British punctuation: a spaced en
    // dash, never an em dash.
    expect(recommendationsLead.split(". ")).toHaveLength(1);
    expect(recommendationsLead).not.toContain("—");
  });
});
