import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { Wave } from ".";
import type { WavePlace } from "./styled";

const renderWave = (at: WavePlace) =>
  render(
    <ThemeProvider theme={themeLight}>
      <Wave at={at} />
    </ThemeProvider>,
  );

describe("Wave", () => {
  // The four places the page has since 2026-12-18, when the wave between
  // How I use AI and Experience went ("usun fale nad Financial data
  // migration") and the one under that section's own photograph came: the
  // hero's foot, the foot of a photograph inside its band (the references
  // page's and How I use AI's), and the footer's top.
  it.each([
    "hero",
    "photo",
    "aiPhoto",
    "footer",
  ] as const satisfies readonly WavePlace[])(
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
