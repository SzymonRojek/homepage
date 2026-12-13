import { css } from "styled-components";
import a from "color-alpha";

// The hero's background since 2026-12-02 (the user's pick from a mock-up of
// proposals, "proposal 5"): a faint table grid, 1px lines in the heading
// colour at 4%, cells 96px wide and 32px tall, the same in both themes'
// own ink. It runs on through the hero's wave to the wave's own edge: the
// band lays it from its bottom edge up and the wave's strip from its top
// edge down, so a line falls where the two meet and the cells carry on
// across the join. Both start on the page's left edge, so the columns line
// up too.
const cellWidth = 96;
const cellHeight = 32;
// 4% since 2026-12-13, down from the 7% the mock-up had: the hero's and the
// pages' small accent line (Eyebrow, 14px semibold) reads on the band at
// 4.99:1 in the light theme, but only 4.34:1 where it crosses a grid line,
// under the 4.5:1 WCAG AA asks for text that size. At 4% the crossing is
// 4.61:1 and the band is still visibly ruled; the heading ink over a line
// stays above 13:1 in both themes. Axe cannot catch this (a gradient
// background is "needs review", not a violation), so the value is the check:
// raise it and the light theme fails AA again.
export const lineAlpha = 0.04;

export const heroGrid = (from: "top" | "bottom") => css`
  background-image:
    linear-gradient(
      ${({ theme }) => a(theme.colors.textPrimary, lineAlpha)} 1px,
      transparent 1px
    ),
    linear-gradient(
      90deg,
      ${({ theme }) => a(theme.colors.textPrimary, lineAlpha)} 1px,
      transparent 1px
    );
  background-position: left ${from};
  background-size: ${cellWidth}px ${cellHeight}px;

  /* Forced colours keep a gradient, which would draw the grid in the
     text colour over everything. */
  @media (forced-colors: active) {
    background-image: none;
  }
`;
