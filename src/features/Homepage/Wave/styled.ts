import styled, { css } from "styled-components";
import type { DefaultTheme } from "styled-components";
import { heroGrid } from "../MainHeader/grid";
import WaveShape from "./wave.svg?react";

// How tall a wave is: it grows with the window, from 24px on a phone to 64px
// from about 1160px up.
export const waveHeight = "clamp(24px, 5.5vw, 64px)";

type Colours = DefaultTheme["colors"];

interface Place {
  // The colours of the blocks over and under the wave.
  upper: (colors: Colours) => string;
  lower: (colors: Colours) => string;
  // Inside the page's column, between two sections, and so let out of it to
  // the window's edges as the bands are.
  inColumn: boolean;
}

// Where a wave lies and what it joins, in page order: the hero's
// photograph to "How I test", How I use AI's photograph to that section's
// own band, and the page's colour to the footer, on every page of the
// site; on the references page, its photograph to the page's colour.
// Change the colours here if the sections change places.
const places = {
  hero: {
    upper: (colors) => colors.heroBand,
    lower: (colors) => colors.storyBand,
    inColumn: false,
  },
  // How I use AI had one too, into Projects from 2026-11-29 and into
  // Experience from 2026-12-13, until 2026-12-18 ("usun fale nad Financial
  // data migration"): the section took a wave of its own that morning,
  // under the photograph it now opens on, so the two stood a section apart
  // and its band meets Experience's in a straight edge instead. It was the
  // only place laid out in the column (`inColumn`), between two sections
  // rather than inside a band, so that rule now has no place to serve and
  // stays for the next one.
  // Experience had one too, into Skills, from 2026-11-29 (the user moved
  // it there from under Skills the same day) until 2026-12-13, when he had
  // it removed: its band ends in a straight edge now, as Skills did.
  // The footer's own: the page's colour dips into it. It rose from the
  // References band until 2026-12-13, on the homepage, where that band was
  // the last section; the band went with the references to a page of their
  // own, which ends on the page's colour as the strategy's pages do, so
  // the one place does for every page (`footerPage`, the strategy pages'
  // since 2026-12-11, was merged back into it). In the light theme the
  // step into Plum Noir is the page's strongest (14.3:1); in the dark
  // theme the footer stands a shade over the page, 1.17:1, the same step
  // as a band's, so the swell shows there too.
  footer: {
    upper: (colors) => colors.site.background,
    lower: (colors) => colors.brand.dark,
    inColumn: false,
  },
  // The references page's photograph (2026-12-15), which ends where every
  // other page's opening band does. Its strip carries no colour of its own:
  // it lies over the picture's foot, inside the band, so the photograph runs
  // on behind the swell and the page's colour rises into it, as How I test's
  // rises into the hero.
  photo: {
    upper: () => "transparent",
    lower: (colors) => colors.site.background,
    inColumn: false,
  },
  // How I use AI's own photograph (2026-12-18, the user: the desk picture
  // becomes that section's opening, with its big line on it and a wave
  // along its foot). It lies inside that band as the other two photographs'
  // waves do, so the picture runs on behind the swell; what rises into it
  // is the section's own band colour, which the rows below stand on.
  aiPhoto: {
    upper: () => "transparent",
    lower: (colors) => colors.aiBand,
    inColumn: false,
  },
} as const satisfies Record<string, Place>;

export type WavePlace = keyof typeof places;

// A strip in the upper block's colour with the lower block's drawn over it,
// rising into it as the shape, both from the theme, so it turns with it. A strip of its own, not a
// shape hung from a neighbour: the hero and the footer clip what hangs out of
// them. Its edges are box edges like the blocks it lies between, and the
// shape runs past its own block's edge (see overflow below), so no hairline
// of the other colour shows at any zoom or screen density.
export const Strip = styled(WaveShape)<{ $at: WavePlace }>`
  display: block;
  width: 100%;
  height: ${waveHeight};
  color: ${({ theme, $at }) => places[$at].lower(theme.colors)};
  background-color: ${({ theme, $at }) => places[$at].upper(theme.colors)};
  /* The shape is drawn 2px past the strip's top and bottom, into the block
     of its own colour, and no further sideways than the strip. An SVG cuts
     its drawing at its exact edge, which may fall on a fraction of a pixel,
     while the strip's colour is laid on whole pixels: the row between them
     showed the strip's colour as a hairline across the page, a quarter of
     its strength at 1366px on a 1.25x screen. */
  overflow: visible;
  clip-path: inset(-2px 0);
  pointer-events: none;

  /* The hero's strip carries the hero's grid on to the wave's edge, laid
     from its top so its lines continue the band's (MainHeader/grid.ts);
     the How I test colour rising over it covers the rest. Its shape is a
     file of its own, wave-hero.svg: the same swell turned half a circle,
     so the hero's band hangs lowest under the photo and the two ends of
     the page mirror each other. Until 2026-12-02 the hero's colour was
     drawn as the shape, turned inside the strip (a turned strip had shown
     a hairline at 816px on a 2x screen), over a strip of How I test's
     colour; the grid could not run on in a shape drawn that way. */
  ${({ $at }) => $at === "hero" && heroGrid("top")}

  /* The photograph's own: laid over the foot of the band it belongs to,
     out of the flow, so the picture reaches the band's bottom edge and the
     swell is cut out of it. The shape is drawn 2px past the strip as
     everywhere else, over the page's colour below, which is its own. */
  ${({ $at }) =>
    ($at === "photo" || $at === "aiPhoto") &&
    css`
      position: absolute;
      bottom: 0;
      left: 0;
      z-index: 3;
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
