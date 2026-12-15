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
// The veil is the whole of the words' contrast, so its shape is the
// accessibility check here, as on the references page: axe reports text
// over a picture as "needs review" and never as a failure, and what is
// under it is a photograph's colours, not a token's. The fade is one fall
// from the left edge to his face, never a slab (the user turned a slab down
// on the references band the same day).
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

  /* On a phone the words take the foot of the band and the veil is heaviest
     there, so the top of it keeps the picture: at that width there is room
     for the words or for the desk, not for both. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    justify-content: flex-end;
    min-height: 560px;
    padding-top: ${({ theme }) => 28 + theme.layout.topBar.mobile}px;
    padding-bottom: calc(${waveHeight} + 32px);
  }
`;

// The photograph, filling the band. It is 1280×700 and the band is taller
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

// The veil: a Plum Noir fade over the picture, heaviest at the left edge
// where the words are and clear by the time it reaches my face, with a
// strip across the top so the header's own words keep their contrast over
// the shelf behind them, and a pool in the bottom-left corner, where the
// lamp behind the monitor throws a warm light. Decoration, and drawn, never
// an element with a colour of its own.
export const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  /* The darkening is a pool around the words, not a wash over the picture
     (the user, 2026-12-15, of the first version, which fell across the
     whole width and the whole top): an ellipse centred on the text, soft
     in both axes, so the top and foot of the band and the right of the
     frame – my face, the chair, the lamp's warm wall – are the photograph
     itself, untouched. The only other layer is a shallow strip for the
     header's own words, which stand on the picture while the bar is bare.
     What the pool must carry is measured on the built page, glyph by
     glyph; see page-design.md. */
  background-repeat: no-repeat;
  background-image:
    /* The header's words. */
    linear-gradient(
      180deg,
      ${veil(0.62)} 0,
      ${veil(0.36)} 88px,
      ${veil(0.1)} 150px,
      ${veil(0)} 200px
    ),
    /* The words' own pool. */
    radial-gradient(
        ellipse 46% 54% at 26% 51%,
        ${veil(0.92)} 0%,
        ${veil(0.88)} 28%,
        ${veil(0.78)} 50%,
        ${veil(0.5)} 68%,
        ${veil(0.2)} 84%,
        ${veil(0)} 100%
      );

  /* Narrower than a desktop the words reach further across the band, so the
     pool widens with them; it still ends well before the right edge. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    background-image:
      linear-gradient(
        180deg,
        ${veil(0.62)} 0,
        ${veil(0.36)} 84px,
        ${veil(0.1)} 144px,
        ${veil(0)} 190px
      ),
      radial-gradient(
        ellipse 52% 55% at 28% 51%,
        ${veil(0.92)} 0%,
        ${veil(0.88)} 30%,
        ${veil(0.78)} 52%,
        ${veil(0.5)} 70%,
        ${veil(0.2)} 86%,
        ${veil(0)} 100%
      );
  }

  /* On a tablet the band is one column of words over the picture: the pool
     is as wide as the band and sits a little below its middle, where the
     words are, and the face keeps the top. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    background-image:
      linear-gradient(
        180deg,
        ${veil(0.6)} 0,
        ${veil(0.32)} 80px,
        ${veil(0)} 170px
      ),
      radial-gradient(
        ellipse 78% 52% at 34% 56%,
        ${veil(0.9)} 0%,
        ${veil(0.86)} 34%,
        ${veil(0.68)} 56%,
        ${veil(0.36)} 74%,
        ${veil(0.12)} 88%,
        ${veil(0)} 100%
      );
  }

  /* On a phone the words take the foot, so the pool does too: my face keeps
     the top of the band, which is the whole of the picture there. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    background-image:
      linear-gradient(
        180deg,
        ${veil(0.52)} 0,
        ${veil(0.26)} 72px,
        ${veil(0)} 150px
      ),
      linear-gradient(
        180deg,
        ${veil(0)} 0,
        ${veil(0)} 26%,
        ${veil(0.46)} 40%,
        ${veil(0.86)} 54%,
        ${veil(0.94)} 72%,
        ${veil(0.95)} 100%
      );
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
