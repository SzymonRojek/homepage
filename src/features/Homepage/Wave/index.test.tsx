import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { Wave } from ".";

const renderWave = (at: "hero" | "ai" | "experience" | "footer") =>
  render(
    <ThemeProvider theme={themeLight}>
      <Wave at={at} />
    </ThemeProvider>,
  );

describe("Wave", () => {
  it.each(["hero", "ai", "experience", "footer"] as const)(
    "at %s is decoration alone, in the theme's colours",
    (at) => {
      renderWave(at);

      const wave = screen.getByTestId(`${at}-wave`);
      // Screen readers and the keyboard pass it by.
      expect(wave).toHaveAttribute("aria-hidden", "true");
      expect(wave).toHaveAttribute("focusable", "false");
      // It stretches to the page's width at the height the styles give it,
      // and carries no colour of its own: the theme's comes through the
      // styles.
      expect(wave).toHaveAttribute("preserveAspectRatio", "none");
      expect(wave.querySelector("path")).toHaveAttribute(
        "fill",
        "currentColor",
      );
    },
  );

  it("takes the layout of the place that holds it", () => {
    render(
      <ThemeProvider theme={themeLight}>
        <Wave at="footer" className="over-the-top" />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("footer-wave")).toHaveClass("over-the-top");
  });
});
