import { describe, expect, it } from "vitest";
import { hub, processPages, type Block } from "./pagesData";

// The hub, which had a description of its own, went on 2026-12-13.
const pages = processPages;
const tables = processPages.flatMap(({ parts }) =>
  parts.flatMap(({ blocks }) =>
    blocks.filter(
      (block): block is Extract<Block, { kind: "table" }> =>
        block.kind === "table",
    ),
  ),
);
const allText = JSON.stringify(pages);

// The ids the pages already use for their own parts (index.tsx and the
// homepage's header and footer); a part's id must not take one of them.
const pageIds = [
  "top",
  "main",
  "page-heading",
  "contact",
  "site-menu",
  "site-footer",
  "site-footer-links",
];

describe("the test strategy's pages", () => {
  it("each have a search description Google won't cut off", () => {
    for (const { description } of pages) {
      expect(description.length).toBeGreaterThan(50);
      expect(description.length).toBeLessThanOrEqual(160);
    }
  });

  // The line under each title is one short sentence since 2026-12-15, at the
  // user's word: as the hero's bio is, of one shape across the five, and
  // each saying what its own page is about. The longest runs 78 characters;
  // the cap is what stops a paragraph creeping back, as the framework's
  // lead had become (two sentences, 229 characters, naming the browsers its
  // own table lists).
  it("lead each page with one short sentence", () => {
    for (const { intro } of pages) {
      expect(intro.length).toBeLessThanOrEqual(90);
      expect(intro).toMatch(/\.$/);
      // One sentence: no full stop inside it, and no semicolon either.
      expect(intro.slice(0, -1)).not.toMatch(/[.;]/);
    }
  });

  // The line under each title in the top bar's panel (2026-12-17): three to
  // five words, no full stop, and never the page's own title said again,
  // which would leave the row saying one thing twice. The cap keeps it to
  // one line of the panel beside the drawing, and keeps `summary`, written
  // for a list on a page, from being pasted in here.
  it("name in a few words what each page holds, for the menu", () => {
    for (const { title, menuLine } of pages) {
      expect(menuLine.length).toBeLessThanOrEqual(40);
      expect(menuLine).not.toMatch(/[.;]/);
      const words = menuLine.split(" ");
      expect(words.length).toBeGreaterThanOrEqual(3);
      expect(words.length).toBeLessThanOrEqual(5);
      expect(menuLine.toLowerCase()).not.toContain(title.toLowerCase());
    }
  });

  it("each have a slug fit for an address, and no two the same", () => {
    const slugs = processPages.map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
  });

  it("end no heading in a full stop", () => {
    for (const { title } of pages) {
      expect(title).not.toMatch(/\.$/);
    }
    for (const { parts } of processPages) {
      for (const { heading } of parts) {
        expect(heading).not.toMatch(/\.$/);
      }
    }
  });

  it("give each part an id of its own, apart from the page's", () => {
    for (const { parts } of processPages) {
      const ids = parts.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) {
        expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
        expect(pageIds).not.toContain(id);
      }
    }
  });

  it("hold one table a part at most, as its heading names it", () => {
    for (const { parts } of processPages) {
      for (const { blocks } of parts) {
        expect(
          blocks.filter(({ kind }) => kind === "table").length,
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  it("give every table row one cell per column, and a name of its own", () => {
    expect(tables.length).toBeGreaterThan(5);
    for (const { columns, rows } of tables) {
      for (const row of rows) {
        expect(row).toHaveLength(columns.length);
      }
      const names = rows.map(([name]) => name);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("close every backtick they open", () => {
    for (const { title, intro, parts } of [...processPages]) {
      const texts = [title, intro, JSON.stringify(parts)];
      for (const text of texts) {
        expect((text.match(/`/g) ?? []).length % 2).toBe(0);
      }
    }
  });

  it("write in the site's British style", () => {
    // A spaced en dash, never an em dash; British spellings.
    expect(allText).not.toContain("—");
    expect(allText).not.toMatch(/\b(behavior|color|organization)\b/i);
    for (const word of [
      "passionate",
      "leverage",
      "seamless",
      "robust",
      "cutting-edge",
      "journey",
    ]) {
      expect(allText.toLowerCase()).not.toContain(word);
    }
  });

  // No reader is named on these pages since 2026-12-13, at the user's word:
  // the strategy says what is tested and how, and reads the same whoever
  // opens it. Before that the approach weighed "what a recruiter must see
  // first", a risk read "a recruiter cannot reach me", and the scope left
  // out a five-second test with recruiters.
  it("name no group of readers", () => {
    for (const word of ["recruiter", "hiring manager", "employer"]) {
      expect(allText.toLowerCase()).not.toContain(word);
    }
    expect(allText).not.toMatch(/\bHR\b/);
  });

  // The IDs are plain numbers and the scale is one letter a cell since
  // 2026-12-13, at the user's word: they read as the numbers and the matrix
  // of a risk table rather than as words to scan. L, M and H, nothing else,
  // so a new row cannot spell one out again.
  it("number risk IDs 1 to 15 and trace every one of them", () => {
    const [risks, traceability] = tables;
    const ids = Array.from({ length: 15 }, (_, index) => `${index + 1}`);

    expect(risks.rows.map(([id]) => id)).toEqual(ids);
    expect(traceability.rows.map(([id]) => id)).toEqual(ids);
  });

  it("rank every risk with one letter for likelihood and for impact", () => {
    const [risks] = tables;

    expect(risks.columns).toEqual(["ID", "Risk", "Likelihood", "Impact"]);
    for (const [, , likelihood, impact] of risks.rows) {
      expect(["L", "M", "H"]).toContain(likelihood);
      expect(["L", "M", "H"]).toContain(impact);
    }
  });

  // The measured numbers are the results page's alone since 2026-12-13,
  // when the hub's scoreboard of rings was removed hours after it arrived:
  // one place per fact, so there is no second copy to drift.
  it("keeps the measured numbers on the results page, dated", () => {
    const results = JSON.stringify(
      processPages.find(({ slug }) => slug === "results"),
    );
    const everywhere = JSON.stringify({ hub, processPages });

    for (const fact of ["78.55%", "831 runs"]) {
      expect(results).toContain(fact);
      // Once in the strategy, in the results page: a count of 1 across the
      // whole of it, so no other page restates it.
      expect(everywhere.split(fact)).toHaveLength(2);
    }
  });

  it("date their last review as a real day", () => {
    expect(hub.reviewed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(hub.reviewed))).toBe(false);
  });
});
