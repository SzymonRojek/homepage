import { describe, expect, it } from "vitest";
import { headFor, pageStructuredData } from "./head";
import { hub, processPages } from "./pagesData";

describe("headFor", () => {
  // The strategy's name still stands between the page's and mine, though it
  // is no longer a page of its own (2026-12-13).
  it("names a page after itself, the strategy and the site", () => {
    expect(headFor({ page: "this-site", index: 2 })).toEqual({
      title: "Automation framework | How this site is tested | Szymon Rojek",
      description: processPages[2].description,
      url: "https://szymonrojek.com/this-site/framework/",
    });
  });
});

describe("pageStructuredData", () => {
  it("says what the page is, whose, and where it sits", () => {
    const { "@graph": graph } = pageStructuredData({
      page: "this-site",
      index: 0,
    });
    const [page, trail] = graph;

    expect(page).toMatchObject({
      "@type": "WebPage",
      name: "Risk analysis",
      url: "https://szymonrojek.com/this-site/risks/",
      inLanguage: "en-GB",
      dateModified: hub.reviewed,
      author: { "@type": "Person", name: "Szymon Rojek" },
    });
    expect(
      trail.itemListElement.map(({ position, name, item }) => [
        position,
        name,
        item,
      ]),
    ).toEqual([
      // The homepage, then the page: the hub stood between them until
      // 2026-12-13, when the user had it removed, so nothing in the trail
      // leads to /this-site/ any more.
      [1, "Szymon Rojek", "https://szymonrojek.com/"],
      [2, "Risk analysis", "https://szymonrojek.com/this-site/risks/"],
    ]);
  });
});
