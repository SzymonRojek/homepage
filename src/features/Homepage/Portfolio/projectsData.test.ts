import { describe, expect, it } from "vitest";
import { projects } from "./projectsData";

// Since 2026-12-11 the section shows this site alone: Talent Outreach, an
// unfinished project, was taken off the page at the user's word. The
// data-testing project is to join it when it is ready.
describe("projects", () => {
  it("holds this site's case study alone", () => {
    expect(projects.map(({ repo }) => repo)).toEqual(["homepage"]);
    expect(projects[0].caseStudy).toBeDefined();
  });
});
