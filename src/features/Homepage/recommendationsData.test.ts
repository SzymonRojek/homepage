import { describe, expect, it } from "vitest";
import {
  recommendations,
  recommendationsButtons,
  recommendationsFeatured,
  recommendationsLead,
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

  it("shows Sushant's, David's and John's cards first, and keeps Jim's with the rest", () => {
    const names = recommendationsFeatured.map(
      (featured) => recommendations.find(({ id }) => id === featured)?.name,
    );
    expect(names).toEqual(["Sushant Gupta", "David Puttock", "John Burrows"]);
    // The lead stands above on its own; his card waits behind the button.
    expect(recommendationsFeatured).not.toContain(recommendationsLead.id);
  });

  it("leads with Jim's closing line, word for word, and his card says something else", () => {
    const jim = recommendations.find(({ id }) => id === recommendationsLead.id);

    expect(jim?.name).toBe("Jim Grinsfelder");
    expect(recommendationsLead.quote).toBe(
      "I'd gladly work with him in the future and you will be fortunate if you get to work with him.",
    );
    expect(jim?.fullText.join(" ")).toContain(recommendationsLead.quote);
    // His card pulls his write-ups, so the page never repeats the lead.
    expect(jim?.pullQuote).not.toBe(recommendationsLead.quote);
    expect(jim?.pullQuote).toBe(
      "His write-ups included everything needed to reproduce the conditions and defects he was reporting.",
    );
    expect(jim?.highlight).toBe(
      "you will be fortunate if you get to work with him",
    );
  });

  it("names each card's button after its writer, by first name", () => {
    expect(recommendationsButtons.readMore("Jim Grinsfelder")).toBe(
      "Read what Jim wrote",
    );
    expect(recommendationsButtons.showAll).toBe("Show all references");
    expect(recommendationsButtons.showFewer).toBe("Show fewer references");
  });
});
