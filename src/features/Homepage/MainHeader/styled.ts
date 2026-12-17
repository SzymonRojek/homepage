import styled from "styled-components";
import type { DefaultTheme } from "styled-components";
import a from "color-alpha";
import { contentColumn, heroIndent } from "../../../core/App/contentColumn";
import { decoding } from "../../../common/decoding";
import { waveHeight } from "../Wave";
import { headlineSize, inWindowWidth } from "./sizes";

// The hero opens on a photograph since 2026-12-15 (the user, after the
// references page, which took one that morning): my own two screens and me
// at the desk, filling the band, with a Plum Noir veil over its left side
// and the words on it in white. It replaces the lavender band with the
// faint table grid and the cut-out portrait on its panel – one picture of
// me on the first screen, not two, so the portrait, its panel and the two
// circles came off the homepage (Portrait/ stays in the repository).
//
// The veil is the whole of the words' contrast, so what it carries is the
// accessibility check here, as on the references page: axe reports text
// over a picture as "needs review" and never as a failure, and what is
// under it is a photograph's colours, not a token's. Since 2026-12-17 it
// is one even darkening of the whole frame, with no shape of its own.
const veil =
  (alpha: number) =>
  ({ theme }: { theme: DefaultTheme }) =>
    a(theme.colors.brand.dark, alpha);

// A region named by the headline, first in <main>: the hero is the start of
// the page's content, so the skip link lands on it, and the top bar is the
// page's banner (until 2026-12-11 the hero was, and the bar in no landmark).
export const Wrapper = styled.section``;

// The band: the picture, its veil and the words stacked in it, and the wave
// over its foot. The height is the picture's room, since the words no
// longer stand beside a panel that sets it.
export const PhotoBand = styled.div`
  position: relative;
  /* The picture and its veil stack inside the band alone, so nothing of the
     page beyond it is drawn over or under them. */
  isolation: isolate;
  display: flex;
  flex-direction: column;
  /* The words are centred between the header's foot and the wave (the
     user, 2026-12-15, of this band and the references page's together):
     the two paddings are the bar and the wave plus the same breathing, so
     the middle of the words is the middle of the room they have. */
  justify-content: center;
  /* The headline still sizes itself from the band's width (cqi, sizes.ts),
     so it only ever shrinks as the window narrows. */
  container-type: inline-size;
  min-height: clamp(640px, 46vw, 720px);
  /* It starts under the header, which the bar's negative margin pulls up
     over it. The foot leaves the wave its own room. */
  padding-top: ${({ theme }) => 40 + theme.layout.topBar.desktop}px;
  padding-bottom: calc(${waveHeight} + 40px);
  color: ${({ theme }) => theme.colors.brand.text};
  /* Under the picture until it arrives: the band is dark from the first
     paint, so the white words are never drawn on a bare page colour. */
  background-color: ${({ theme }) => theme.colors.brand.dark};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    min-height: 580px;
    padding-top: ${({ theme }) => 40 + theme.layout.topBar.mobile}px;
  }

  /* On a phone the words take the foot of the band, where the desk and the
     keyboard are the darkest part of the frame: at that width there is room
     for the words or for the screens, not for both. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    justify-content: flex-end;
    min-height: 560px;
    padding-top: ${({ theme }) => 28 + theme.layout.topBar.mobile}px;
    padding-bottom: calc(${waveHeight} + 32px);
  }
`;

// The photograph, filling the band. It is 1344×756 and the band is taller
// in proportion at every width below a desktop, so the crop is chosen by
// object-position: the two screens and me on a wide window, and me alone as
// the band grows taller than it is wide.
export const Shot = styled.img`
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* A wide window crops the top and the bottom alone: the desk's front edge
     goes before the ceiling, since the screens and my head are what the
     picture is. */
  object-position: 50% 24%;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    object-position: 58% 20%;
  }

  /* On a phone the band shows about two fifths of the frame's width: the
     second screen and me, so a face is what reads at a glance. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    object-position: 70% 20%;
  }

  /* Forced colours paint their own background under the words; a photograph
     there would leave them unreadable. */
  @media (forced-colors: active) {
    display: none;
  }
`;

// The veil: a light darkening of the whole picture with one wide fall across
// it, from the side the words stand on (the user, 2026-12-17: "przyciemnij
// lekko zdjecia", and then "lighter veil with one wide soft fall" when a
// flat one turned out to cost 0.63 everywhere). A flat veil has nowhere to
// be heavier, so it has to beat the brightest thing the words cross over
// the whole frame; a fall is heavy where they are and lets the rest of the
// picture - here the right of the frame, where I am - stay near its own
// light. It has no edge anywhere, which is what parted it from the pool of
// 2026-12-15 (an ellipse under the words, which read as a blob laid on the
// photograph) and from the slab before that.
//
// The fall lives where the words do: from 992px they stand in a column of
// their own, set in by heroIndent, and reach at most 57% across the band at
// any width, measured. Below 992px there is no indent, the words cross the
// band (90% of it at 390px) and the wordmark is alone at the top, so the
// veil is flat there and nothing lies over the bar, at his word.
//
// The veil is still the whole of the words' contrast, since what is under
// them is a photograph's colours and not a token's: axe reports text over
// a picture as "needs review" and never as a failure, so what this costs
// is measured on the built page, glyph by glyph. See page-design.md.
export const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background-color: ${veil(0.45)};
  background-repeat: no-repeat;
  background-image:
    /* The header's own words, through the bar's height: at the top the
       links reach 95% across, so this one spans the width. */
    linear-gradient(
      180deg,
      ${veil(0.34)} 0,
      ${veil(0.3)} 120px,
      ${veil(0)} 180px
    ),
    /* The one wide fall, holding its weight past the words' far edge and
       clear before the frame's right third. */
    linear-gradient(
        90deg,
        ${veil(0.38)} 0,
        ${veil(0.38)} 50%,
        ${veil(0.36)} 60%,
        ${veil(0.26)} 78%,
        ${veil(0.08)} 90%,
        ${veil(0)} 97%
      );

  /* Below 992px the words cross the band and the wordmark stands alone at
     the top, so the fall has nowhere to be light and nothing lies over the
     bar: one flat veil, as the whole picture had until this one. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    background-color: ${veil(0.63)};
    background-image: none;
  }

  @media (forced-colors: active) {
    display: none;
  }
`;

// The words, set in from the page's own column and no wider than the veil is
// heavy, so nothing is ever read against the clear half of the picture. The
// indent is the references band's, from one place (the user, 2026-12-15:
// "on larger screens the main hero's text should go right as well").
export const Inner = styled.div`
  ${contentColumn}
  position: relative;
  z-index: 2;
  padding-left: calc(
    ${({ theme }) => theme.layout.gutter.desktop}px + ${heroIndent}
  );

  @media (max-width: ${({ theme }) =>
      theme.breakpoints.tabletHorizontalMax}px) {
    padding-left: calc(
      ${({ theme }) => theme.layout.gutter.tablet}px + ${heroIndent}
    );
  }

  /* Below 992px the band is narrow and the words already reach across it. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-left: ${({ theme }) => theme.layout.gutter.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-left: ${({ theme }) => theme.layout.gutter.mobile}px;
  }
`;

// The small line over the headline, "Test Engineer · Data QA", in small
// spaced capitals in Wasabi, the accent every dark block takes in both
// themes (the light theme's olive is 2.97:1 on Plum Noir). Capitals by CSS,
// so screen readers read the words.
export const Eyebrow = styled.p`
  /* It decodes into place as the page opens (useDecode, since
     2026-12-02). */
  --ink: ${({ theme }) => theme.colors.brand.accent};
  ${decoding}
  margin: 0 0 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.12em;
  text-transform: uppercase;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-bottom: 12px;
    font-size: 13px;
  }
`;

// The start of the h1, for screen readers and search engines only: sighted
// visitors see the name in the navigation right above, and no title.
export const NameAndTitle = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;

// The tagline as the headline and the h1 of the page, on one line. Its size
// follows the band's width (sizes.ts), so it only ever shrinks as the
// window narrows: 64px, the reference page's h1, from about 1256px, 42px at
// 768px, 29px at 360px. Only below 360px does it break, into balanced
// lines. Change its sizes with the tagline, in sizes.ts.
export const Headline = styled.h1`
  margin: 0;
  text-wrap: balance;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: ${inWindowWidth(headlineSize)};
  font-size: ${headlineSize};
  font-weight: 600;
  line-height: 1.25;
  color: ${({ theme }) => theme.colors.brand.text};
`;

// The highlighted words on a tilted block, like a sticker. On the veil it
// is Wasabi with the dark page's ink on it, in both themes, as every accent
// on a dark block is; it was the light theme's olive while the hero was a
// light band. They stay on one line.
export const Highlight = styled.span`
  display: inline-block;
  padding: 0 0.22em;
  color: ${({ theme }) => theme.colors.brand.onAccent};
  background: ${({ theme }) => theme.colors.brand.accent};
  border-radius: 0.14em;
  transform: rotate(-2deg);
  white-space: nowrap;
`;

// The bio, as the reference page sets its intro paragraphs: 24px, 20px on
// tablets and 18px on phones. It is kept well inside the veil's weight, so
// it wraps before it reaches the clear half of the picture.
export const Summary = styled.p`
  max-width: 22em;
  margin: 28px 0 0;
  font-size: 24px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.brand.text};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    max-width: 24em;
    font-size: 20px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 20px;
    font-size: 18px;
  }
`;

// Under the bio, and quieter than it: where I am and that I would move. The
// dark block's own muted colour, as the footer's note is (6.7:1 on Plum
// Noir), rather than the page's, which is a step too dark here.
export const Location = styled.p`
  margin: 24px 0 0;
  font-size: 16px;
  line-height: 1.75;
  /* White, not the dark block's muted colour, since 2026-12-15, when the
     words were set in from the column: over a photograph a muted colour has
     no fixed background to be measured against, and at its new place this
     line crossed the desk at 4.1:1 where it had kept 5.2:1 on the column's
     edge. The references band's lead is white for the same reason. The
     hierarchy here is size, 16px under the bio's 24px, not weight of ink. */
  color: ${({ theme }) => theme.colors.brand.text};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 20px;
    font-size: 14px;
    line-height: 1.6;
  }
`;

// The dot between the two facts of the location line: on phones and
// tablets it gives way to a line break, so "Open to relocation" starts its
// own line on the left (the user, 2026-12-01).
export const LocationBreak = styled.span`
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
    height: 0;
    overflow: hidden;
  }
`;
