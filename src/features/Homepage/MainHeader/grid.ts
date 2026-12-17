import { css, type DefaultTheme } from "styled-components";
import a from "color-alpha";

// The hero's background since 2026-12-02 (the user's pick from a mock-up of
// proposals, "proposal 5"): a faint table grid, 1px lines at 4%, cells 96px
// wide and 32px tall. **In white since 2026-12-17**, when the band it lies
// on became dark in both themes (the user): it was the heading ink, which
// on that band would not show at all. The homepage's hero carried it until
// 2026-12-15, when that band became a photograph; the strategy's five
// pages are where it lives now, on their band and on the wave under it.
//
// It runs on through that wave to the wave's own edge: the band lays it
// from its bottom edge up and the wave's strip from its top edge down, so a
// line falls where the two meet and the cells carry on across the join.
// Both start on the page's left edge, so the columns line up too.
const cellWidth = 96;
const cellHeight = 32;
// 4% since 2026-12-13, when the band was light and the lines were the
// heading ink: at the 7% the mock-up had, the small accent line (Eyebrow,
// 14px semibold) read 4.34:1 where it crossed a line, under the 4.5:1 WCAG
// AA asks for text that size, and 4.61:1 at 4%. The band is dark in both
// themes since 2026-12-17 and the lines are white, which lifts it: Wasabi
// over a line is 9.8:1 and the white heading 13.8:1, so the alpha is no
// longer what holds AA here - it is what keeps the ruling faint. Axe
// cannot catch either (a gradient background is "needs review", not a
// violation), so theme.test.ts works the crossing out.
export const lineAlpha = 0.04;

// The lines' colour: the dark block's own white, so one value serves both
// themes, as the band under it does.
export const gridInk = (theme: DefaultTheme) =>
  a(theme.colors.brand.text, lineAlpha);

export const heroGrid = (from: "top" | "bottom") => css`
  background-image:
    linear-gradient(${({ theme }) => gridInk(theme)} 1px, transparent 1px),
    linear-gradient(
      90deg,
      ${({ theme }) => gridInk(theme)} 1px,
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
