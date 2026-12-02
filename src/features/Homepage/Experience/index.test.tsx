import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it, vi } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { Experience } from ".";

vi.mock("../experienceData", () => ({
  experienceLabel: "Experience · Jan 2024 – now",
  experienceHeadline: {
    text: "Six years in retail testing",
    highlight: "retail testing",
  },
  jobs: [
    {
      role: "Test Engineer",
      company: "Current Co",
      location: "Leeds, UK",
      details: "Finance",
      period: "Jan 2024 – now",
      points: ["Write tests."],
    },
    {
      role: "Tester",
      company: "Past Co",
      location: "York, UK",
      details: "Retail",
      period: "2020 – 2023",
      points: ["Run tests."],
    },
  ],
}));

const renderExperience = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <Experience />
    </ThemeProvider>,
  );

describe("Experience", () => {
  it("shows each job with its role, company and sector", () => {
    renderExperience();

    const section = screen.getByRole("region", { name: "Experience" });
    expect(
      within(section).getByRole("heading", { name: "Test Engineer" }),
    ).toBeInTheDocument();
    expect(within(section).getByText("Current Co")).toBeVisible();
    // Where, on its own line under the company (since 2026-12-02).
    expect(within(section).getByText("Current Co").nextElementSibling).toBe(
      within(section).getByText("Leeds, UK"),
    );
    expect(within(section).getByText("Finance")).toBeVisible();
    expect(within(section).getByText("Write tests.")).toBeVisible();
    // The period once, in the label over the section, never again by the
    // job (since 2026-12-02).
    expect(within(section).getAllByText(/Jan 2024 – now/)).toHaveLength(1);
    expect(within(section).queryByText("Jan 2024 – now")).toBeNull();
  });

  it("opens on a small label, its name and period, over the big line", () => {
    renderExperience();

    // Since 2026-12-02: the words themselves are in the page from the
    // start; the glyphs that decode into them are only drawn over them.
    const label = screen.getByText("Experience · Jan 2024 – now");
    const bigLine = screen.getByText(/^Six years in/);
    expect(label.tagName).toBe("P");
    expect(label.nextElementSibling).toBe(bigLine);
    expect(label).not.toHaveAttribute("data-shown");
  });

  it("opens on a big line that is a fact, its key words marked", () => {
    renderExperience();

    const section = screen.getByRole("region", { name: "Experience" });
    // One line, read whole: the marked words are part of the sentence.
    expect(section).toHaveTextContent("Six years in retail testing");
    expect(within(section).getByText("retail testing").tagName).toBe("MARK");
    // Not a heading: the section's h2 is its name, off screen.
    expect(
      within(section).queryByRole("heading", { name: /Six years/ }),
    ).toBeNull();
  });

  it("shows only jobs: education and languages have their own places", () => {
    renderExperience();

    const section = screen.getByRole("region", { name: "Experience" });
    expect(within(section).queryByText(/Education/)).toBeNull();
    expect(within(section).queryByText(/Languages/)).toBeNull();
  });
});
