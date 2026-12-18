import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it, vi } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { Skills } from ".";

vi.mock("../experienceData", () => ({
  education: [
    {
      title: "ISTQB",
      detail: "Preparing for the exam now.",
      year: "Now",
      next: true,
    },
    { title: "React School", detail: "React workshops", year: "2022" },
  ],
}));

vi.mock("../skillsData", () => ({
  testingSkills: ["SQL"],
  automationSkills: ["Playwright"],
  programmingSkills: ["React"],
  testTypes: ["Functional (test type)", "Integration (test level)"],
  tools: ["Git", "VS Code"],
  languages: [
    { name: "Polish", level: "Native" },
    { name: "English", level: "Professional working proficiency" },
  ],
}));

const renderSkills = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <Skills />
    </ThemeProvider>,
  );

const itemsOf = (list: HTMLElement) =>
  within(list)
    .getAllByRole("listitem")
    .map(({ textContent }) => textContent);

describe("Skills", () => {
  it("shows the three groups and learning, then the three rows of facts", () => {
    renderSkills();

    const section = screen.getByRole("region", { name: "Skills & learning" });
    expect(
      within(section)
        .getAllByRole("heading", { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual([
      "Testing",
      "Automation",
      "Programming",
      "Learning",
      "Test scope & types",
      "Tools",
      "Languages",
    ]);
  });

  // Tags since 2026-11-29: each row is a list named by its heading, one item
  // an entry, so a screen reader hears "Tools, list, 2 items" and the words a
  // recruiter searches for stand apart.
  it("lists the test scope, the tools and the languages, one tag an entry", () => {
    renderSkills();

    const section = screen.getByRole("region", { name: "Skills & learning" });
    const list = (name: string) => within(section).getByRole("list", { name });
    // Each tag says in brackets what kind of thing it is since 2026-12-18,
    // as a test strategy does: the bracket is part of the tag's own words,
    // not something the component adds.
    expect(itemsOf(list("Test scope & types"))).toEqual([
      "Functional (test type)",
      "Integration (test level)",
    ]);
    expect(itemsOf(list("Tools"))).toEqual(["Git", "VS Code"]);
    expect(itemsOf(list("Languages"))).toEqual([
      "Polish (native)",
      "English (professional working proficiency)",
    ]);
  });

  it("names each row of facts by a heading with an id of its own", () => {
    renderSkills();

    const rows: [string, string][] = [
      ["Test scope & types", "skills-test-types"],
      ["Tools", "skills-tools"],
      ["Languages", "skills-languages"],
    ];
    for (const [name, id] of rows) {
      const heading = screen.getByRole("heading", { level: 3, name });
      const list = screen.getByRole("list", { name });
      expect(heading).toHaveAttribute("id", id);
      expect(list.tagName).toBe("UL");
      expect(list).toHaveAttribute("aria-labelledby", id);
      // The heading, then its list: one row.
      expect(heading.nextElementSibling).toBe(list);
    }
  });

  // They were three lines of plain text, "Tools: Git · VS Code".
  it("no longer runs the facts together with dots and colons", () => {
    renderSkills();

    const section = screen.getByRole("region", { name: "Skills & learning" });
    expect(
      within(section).queryByText(/^(Test scope & types|Tools|Languages):/),
    ).toBeNull();
    expect(section).not.toHaveTextContent(" · VS Code");
    expect(section).not.toHaveTextContent(
      "Functional (test type) · Integration (test level)",
    );
  });

  it("lists what I'm learning: the next course tagged, then the done ones", () => {
    renderSkills();

    const courses = within(
      screen.getByRole("list", { name: "Courses and certifications" }),
    ).getAllByRole("listitem");
    expect(courses.map(({ textContent }) => textContent)).toEqual([
      "ISTQBNextPreparing for the exam now.",
      "React School2022 · React workshops",
    ]);
  });
});
