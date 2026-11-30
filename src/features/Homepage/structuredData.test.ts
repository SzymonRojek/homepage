import { describe, expect, it } from "vitest";
import {
  automationSkills,
  programmingSkills,
  testTypes,
  testingSkills,
} from "./skillsData";
import { structuredData, structuredDataJson } from "./structuredData";

describe("structuredData", () => {
  const [website, page] = structuredData()["@graph"];

  it("names the site after me, at its address", () => {
    expect(website).toEqual({
      "@type": "WebSite",
      name: "Szymon Rojek",
      url: "https://szymonrojek.com/",
    });
  });

  it("describes a profile page about me, linked to my other profiles", () => {
    expect(page).toMatchObject({
      "@type": "ProfilePage",
      url: "https://szymonrojek.com/",
      mainEntity: {
        "@type": "Person",
        name: "Szymon Rojek",
        jobTitle: "Test Engineer",
        image: "https://szymonrojek.com/szymon-rojek.jpg",
        homeLocation: { "@type": "Place", name: "Hove, UK" },
        sameAs: [
          "https://www.linkedin.com/in/szymon--rojek/",
          "https://github.com/SzymonRojek",
        ],
      },
    });
  });

  it("describes me in the words the page itself shows", () => {
    const { description } = page.mainEntity;

    // The hero's bio, so a reader that never runs the page's JavaScript
    // still gets the sentences a visitor reads.
    expect(description).toContain("financial data migrations and ETL with SQL");
    // No tool in the hero since 2026-11-27, at the user's word: it says
    // that I can automate tests, and Skills names what with.
    expect(description).toContain("I can automate tests.");
    expect(description).not.toContain("Playwright");
    // Never the non-breaking hyphen a hero line may carry to stay whole on
    // a phone: it would not match a search for the word.
    expect(description).not.toContain("\u2011");
  });

  it("lists the skills shown on the page, testing first", () => {
    const { knowsAbout } = page.mainEntity;

    // Every skill in the three lists on the page, then the test types,
    // and none more.
    expect(knowsAbout).toHaveLength(
      testingSkills.length +
        automationSkills.length +
        programmingSkills.length +
        testTypes.length,
    );
    expect(knowsAbout[0]).toBe("ETL & data migration testing");
    expect(knowsAbout).toContain("Playwright & TypeScript");
    // A test type reads as one word on the page, a tag under the "Test
    // types" heading; here each has to carry the noun to stand on its own.
    expect(knowsAbout).toContain("Integration testing");
    expect(knowsAbout).toContain("End-to-end (E2E) testing");
    expect(knowsAbout).not.toContain("Integration");
    // Only the types of testing done: the data ones left the list on
    // 2026-11-30 and are named in the Testing skills instead.
    expect(knowsAbout).not.toContain("ETL testing");
  });
});

describe("structuredDataJson", () => {
  it("is the structured data as JSON", () => {
    expect(JSON.parse(structuredDataJson())).toEqual(structuredData());
  });

  it("can't close its script tag early", () => {
    const json = structuredDataJson({ name: "</script><script>alert(1)" });

    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)" });
  });
});
