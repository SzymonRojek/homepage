import styled from "styled-components";
import a from "color-alpha";
import { inWindowWidth, photoHeight } from "../sizes";

// How far down the photo's square the panel starts: the top of the head
// (from 3.7% of the photo down) rises above the panel's top edge, as on the
// Pinterest Palette 2026 page (the user, 2026-11-30). The photo and its box
// keep their size and place, so nothing around them moves.
export const panelTop = "22%";

// On phones the photo's height follows the band's width (sizes.ts).
const phoneHeight = `clamp(160px, 46cqi, ${photoHeight})`;

// The photo's place in the hero: as wide as its column, whose right edge is
// the content column's. The panel and its circles stand in it (Stage), a
// little in from its right edge, so the orange circle has room beside it.
export const Frame = styled.div`
  justify-self: end;
  /* 310 x 344px beside the 64px headline, still 267px tall at 768px, where
     its column is the room left beside the one-line headline (about 210px)
     and the panel crops the photo at the shoulders, so the head keeps its
     size. */
  width: 100%;
  height: ${inWindowWidth(photoHeight)};
  height: ${photoHeight};

  /* On phones, beside the location line: its top level with it, at most
     200px wide, so the text keeps room, with the section's space under it.
     Just under 768px it is as tall as just above, and it shrinks with the
     screen from about 680px down. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    /* Beside the location line, under the bio: the second column, in the
       row the location line opens. No row number: the grid places it after
       the full-width lines, however many stand above (a fixed third row
       pushed it up between the headline and the bio once the small line
       over the headline came, 2026-12-01). */
    grid-column: 2;
    height: ${inWindowWidth(phoneHeight)};
    height: ${phoneHeight};
    width: min(200px, calc(0.8 * ${inWindowWidth(phoneHeight)}));
    width: min(200px, calc(0.8 * ${phoneHeight}));
    margin-top: 28px;
    margin-bottom: 16px;
  }
`;

// The panel and its circles. "isolate" keeps the circles behind the panel
// and above the band. It stands 15% of the frame's width in from the
// frame's right edge: the orange circle hangs 11% of the panel's width past
// the panel, so it keeps about 20px clear of the content's edge (the user,
// 2026-11-30: it ran into the window's edge on a laptop). The hero's grid
// gives the frame that much more room (photoRoom in sizes.ts), so the panel
// keeps its size.
export const Stage = styled.div`
  position: relative;
  isolation: isolate;
  height: 100%;
  margin-right: 15%;
`;

// The two filled circles behind the panel, as on the reference page: a
// large one peeking out over its top-right corner and a small one at its
// left edge, both in the accent. Sized from the panel, so they shrink with it.
// Decoration: the hero's band clips what hangs past its edge.
export const Circle = styled.span<{ $at: "top" | "side" }>`
  position: absolute;
  z-index: -1;
  aspect-ratio: 1;
  border-radius: 50%;
  pointer-events: none;

  ${({ $at, theme }) =>
    $at === "top"
      ? `
        top: calc(${panelTop} - 8%);
        right: -11%;
        width: 43%;
        background: ${theme.colors.brand.pop};
      `
      : `
        bottom: 12%;
        left: -7%;
        width: 21%;
        background: ${theme.colors.brand.highlight};
      `}

  /* Forced colours would paint them as solid discs of the text colour. */
  @media (forced-colors: active) {
    display: none;
  }
`;

// The photo's frame and the rounded panel it stands on. The panel is drawn
// behind the photo (::before) from panelTop down; the clip keeps the photo
// to the panel's sides and its rounded bottom corners and leaves the top
// open, so the head stands out over the hero's band.
export const Panel = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  clip-path: inset(
    0 round 0 0 ${({ theme }) => theme.borderRadius}
      ${({ theme }) => theme.borderRadius}
  );

  &::before {
    content: "";
    position: absolute;
    inset: ${panelTop} 0 0;
    background: ${({ theme }) => theme.colors.brand.photo};
    border-radius: ${({ theme }) => theme.borderRadius};
  }
`;

// Since 2026-12-02 (the user's pick from a mock-up of proposals, "proposal
// 5", with the hero's grid): three rows of a table drawn across the panel,
// behind the photo, so they show only where the cut-out leaves the panel
// bare. Each a hairline with its id over it at the left, in the system's
// monospace; the middle row has passed, in the accent with a tick. On the
// panel's muted plum in both themes, so white and Wasabi read on it.
export const Rows = styled.div`
  position: absolute;
  inset: ${panelTop} 0 0;
  pointer-events: none;

  @media (forced-colors: active) {
    display: none;
  }
`;

export const Row = styled.span<{ $passed?: boolean }>`
  position: absolute;
  left: 0;
  right: 0;
  padding: 0 10px;
  font-family: ${({ theme }) => theme.fontMono};
  font-size: 10px;
  line-height: 14px;
  color: ${({ theme, $passed }) =>
    $passed ? theme.colors.brand.accent : a(theme.colors.brand.text, 0.8)};
  /* The line under the words. */
  border-bottom: 1px solid
    ${({ theme, $passed }) =>
      $passed ? theme.colors.brand.accent : a(theme.colors.brand.text, 0.4)};

  &:nth-child(1) {
    top: calc(16% - 15px);
  }

  &:nth-child(2) {
    top: calc(46% - 15px);
  }

  &:nth-child(3) {
    top: calc(76% - 15px);
  }
`;

// The cut-out photo in its own colours, filling the frame from the bottom,
// its shoulders on the panel's bottom edge. Positioned, so it is drawn over
// the panel.
export const Photo = styled.img`
  position: relative;
  display: block;
  width: 100%;
  max-width: none;
  height: 100%;
  object-fit: cover;
  object-position: center bottom;
`;
