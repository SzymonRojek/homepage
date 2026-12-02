import { css } from "styled-components";
import a from "color-alpha";

// The hero's background since 2026-12-02 (the user's pick from a mock-up of
// proposals, "proposal 5"): a faint table grid, 1px lines in the heading
// colour at 7%, cells 96px wide and 32px tall, the same in both themes'
// own ink. It runs on through the hero's wave to the wave's own edge: the
// band lays it from its bottom edge up and the wave's strip from its top
// edge down, so a line falls where the two meet and the cells carry on
// across the join. Both start on the page's left edge, so the columns line
// up too.
const cellWidth = 96;
const cellHeight = 32;

export const heroGrid = (from: "top" | "bottom") => css`
  background-image:
    linear-gradient(
      ${({ theme }) => a(theme.colors.textPrimary, 0.07)} 1px,
      transparent 1px
    ),
    linear-gradient(
      90deg,
      ${({ theme }) => a(theme.colors.textPrimary, 0.07)} 1px,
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
