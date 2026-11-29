import styled, { css } from "styled-components";
import type { DefaultTheme } from "styled-components";
import WaveShape from "./wave.svg?react";

// How tall a wave is: it grows with the window, from 24px on a phone to 64px
// from about 1160px up.
export const waveHeight = "clamp(24px, 5.5vw, 64px)";

type Colours = DefaultTheme["colors"];

interface Place {
  // The colours of the blocks over and under the wave.
  upper: (colors: Colours) => string;
  lower: (colors: Colours) => string;
  // The file draws the lower block rising into the upper one. Turned half a
  // circle, the same shape is the upper block hanging into the lower one.
  // The hero's is turned, so the two ends of the page mirror each other and
  // the near-black hangs lowest under the photo; so is the one over
  // References, which mirrors the footer's under the same band.
  turned: boolean;
  // Inside the page's column, between two sections, and so let out of it to
  // the window's edges as the bands are.
  inColumn: boolean;
}

// Where a wave lies and what it joins, in page order: the hero to "How I
// test", "How I use AI" to Projects (on the page's colour), Skills (on the
// page's colour too) to References, References to the footer. Change the
// colours here if the sections change places.
const places = {
  hero: {
    upper: (colors) => colors.brand.dark,
    lower: (colors) => colors.storyBand,
    turned: true,
    inColumn: false,
  },
  ai: {
    upper: (colors) => colors.aiBand,
    lower: (colors) => colors.site.background,
    turned: false,
    inColumn: true,
  },
  skills: {
    upper: (colors) => colors.site.background,
    lower: (colors) => colors.quoteBand,
    turned: true,
    inColumn: true,
  },
  footer: {
    upper: (colors) => colors.quoteBand,
    lower: (colors) => colors.brand.dark,
    turned: false,
    inColumn: false,
  },
} as const satisfies Record<string, Place>;

export type WavePlace = keyof typeof places;

// A strip in one block's colour with the other block's drawn over it as the
// shape, both from the theme, so it turns with it. A strip of its own, not a
// shape hung from a neighbour: the hero and the footer clip what hangs out of
// them. Its edges are box edges like the blocks it lies between, and the
// shape runs past its own block's edge (see overflow below), so no hairline
// of the other colour shows at any zoom or screen density.
export const Strip = styled(WaveShape)<{ $at: WavePlace }>`
  display: block;
  width: 100%;
  height: ${waveHeight};
  color: ${({ theme, $at }) =>
    places[$at][places[$at].turned ? "upper" : "lower"](theme.colors)};
  background: ${({ theme, $at }) =>
    places[$at][places[$at].turned ? "lower" : "upper"](theme.colors)};
  /* The shape is drawn 2px past the strip's top and bottom, into the block
     of its own colour, and no further sideways than the strip. An SVG cuts
     its drawing at its exact edge, which may fall on a fraction of a pixel,
     while the strip's colour is laid on whole pixels: the row between them
     showed the strip's colour as a hairline across the page, a quarter of
     its strength at 1366px on a 1.25x screen. */
  overflow: visible;
  clip-path: inset(-2px 0);
  pointer-events: none;

  /* The shape is turned inside the strip, about the middle of the file's
     1440 x 80 drawing, and the strip itself stays unturned. Turning the
     whole strip made it a layer of its own, which the browser does not snap
     to whole pixels as it does the blocks around it: where the hero ended
     on a fraction of a pixel (at 816px wide on a 2x screen, for one) the
     page's colour showed between the two as a hairline right across the
     hero, over the wave. */
  ${({ $at }) =>
    places[$at].turned &&
    css`
      path {
        transform-origin: 720px 40px;
        transform: rotate(180deg);
      }
    `}

  /* Between two sections it takes the place of the straight edge between
     them: as wide as the bands, under a section on the page's colour by a
     section's own space and right under a band, and a band that follows it
     starts right under it. */
  ${({ $at }) =>
    places[$at].inColumn &&
    css`
      width: 100vw;
      max-width: none;
      margin-top: ${({ theme }) => theme.layout.section.desktop}px;
      margin-left: calc(50% - 50vw);

      .section-band + &,
      & + .section-band {
        margin-top: 0;
      }

      @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
        margin-top: ${({ theme }) => theme.layout.section.mobile}px;
      }
    `}

  /* Forced colours repaint the strip and the shape but not the blocks around
     them, which would leave a wave of text colour on its own. Unseen, not
     gone, so the space it holds between two sections stays. */
  @media (forced-colors: active) {
    visibility: hidden;
  }
`;
