import { describe, expect, it } from "vitest";
import { projects, projectsHeadline } from "./projectsData";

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

describe("Talent Outreach's card", () => {
  const talent = projects.find(({ repo }) => repo === "talent-outreach")!;

  // The name alone: its sentence says what it does (2026-12-08).
  it("is headed by the name alone, its full title kept for the case study", () => {
    expect(talent.cardTitle).toBe("Talent Outreach");
    expect(talent.title).toMatch(/^Talent Outreach: /);
    expect(talent.teaser).toBeTruthy();
  });

  it("shows the app on a desktop and a phone, in each theme", () => {
    const { screens } = talent;
    expect(screens).toBeDefined();
    const files = [screens!.light, screens!.dark].flatMap(
      ({ desktop, phone }) => [
        desktop.src,
        desktop.small,
        phone.src,
        phone.small,
      ],
    );
    // Eight different pictures: no theme or size borrows another's.
    expect(new Set(files).size).toBe(8);
    // Each named for a visitor who cannot see it, and saying whose it is.
    expect(screens!.desktopAlt).toMatch(
      /^Talent Outreach's dashboard on a desktop/,
    );
    expect(screens!.phoneAlt).toMatch(
      /^Talent Outreach's dashboard on a phone/,
    );
  });

  it("is the only card with screenshots, and the featured one", () => {
    expect(projects.filter(({ screens }) => screens)).toEqual([talent]);
    expect(talent.featured).toBe(true);
  });
});
