import styled from "styled-components";
import type { DefaultTheme } from "styled-components";
import a from "color-alpha";
import { contentColumn, heroIndent } from "../../core/App/contentColumn";
import { waveHeight } from "../Homepage/Wave";
import { BigLineMark } from "../Homepage/Section";
import { Lead as PageLead, Title as PageTitle } from "../Page/styled";

// The references page opens on a photograph instead of the hero's band (the
// user, 2026-12-15, after terraquest.co.uk): the picture fills the band, an
// even Plum Noir veil lies over the whole of it, and the heading stands on
// it in white with its last words in Wasabi. The band's faint
// table grid went with the change – a grid under a photograph is noise, and
// the photograph is what the band now says.
//
// The veil is the whole of the words' contrast, so its shape is the
// accessibility check here: axe reports text over a picture as "needs
// review" and never as a failure, and the colours under it are a
// photograph's, not a token's. Measured on the built page (see
// e2e/references.spec.ts, which samples the pixels behind the heading),
// white keeps 4.5:1 everywhere the words reach at every width.
const veil =
  (alpha: number) =>
  ({ theme }: { theme: DefaultTheme }) =>
    a(theme.colors.brand.dark, alpha);

export const PhotoBand = styled.section`
  position: relative;
  /* The picture and its veil stack inside the band alone, so nothing of the
     page beyond it is drawn over or under them. */
  isolation: isolate;
  display: flex;
  flex-direction: column;
  /* The words are centred between the header's foot and the wave (the
     user, 2026-12-15): the band's two paddings are the bar and the wave
     plus the same breathing, so the middle of the words is the middle of
     the room they have. They were at the top until then, where the room
     behind him is even and dark; the letter below them is a white sheet,
     and text over it would need a veil heavy enough to bury the picture –
     the slab this band had for an hour that day, which the user turned
     down ("terraquest has a great solution"): that one was heavy across
     the left half alone and had an edge where it stopped, where the
     darkening is now even over the whole frame. What lets the words come
     down is the picture, not the veil: the filament bulbs behind the
     glass, blown white in the frame and right at their height, are blurred
     out in me-references.webp – three in the frame this band opened on,
     two in the one it holds now. */
  justify-content: center;
  min-height: clamp(620px, 44vw, 700px);
  padding-top: ${({ theme }) => 40 + theme.layout.topBar.desktop}px;
  padding-bottom: calc(${waveHeight} + 40px);
  color: ${({ theme }) => theme.colors.brand.text};
  /* Under the picture until it arrives: the band is dark from the first
     paint, so the white words are never drawn on a bare page colour. */
  background-color: ${({ theme }) => theme.colors.brand.dark};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    min-height: 520px;
    padding-top: ${({ theme }) => 40 + theme.layout.topBar.mobile}px;
  }

  /* On a phone the words sit at the foot, so the faces keep the top of the
     band: at that width the picture has room for one or the other, not
     both. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    justify-content: flex-end;
    min-height: 480px;
    padding-top: ${({ theme }) => 28 + theme.layout.topBar.mobile}px;
    padding-bottom: calc(${waveHeight} + 32px);
  }
`;

// The photograph itself, filling the band. Its own proportions are 3:2 and
// the band is a letterbox, so the crop is chosen by object-position: the
// desk and the letter on wide screens, the two of them and the faces as the
// band grows taller than it is wide.
export const Shot = styled.img`
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* He sits on the right in the frame itself since the second one he gave
     on 2026-12-17, so the two of them read from the veil outwards – the
     letter and the laptop under the words, his face in the clear half –
     and nothing is mirrored any more. The band is a letterbox and the
     picture is 16:9, so a window from about 1100px up crops it from the
     top and bottom alone; narrower than that the band is the taller shape
     and the crop comes off the sides instead, which this position
     centres. */
  object-position: 50% 10%;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    object-position: 56% 16%;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    object-position: 62% 10%;
  }

  /* Forced colours paint their own background under the words; a photograph
     there would leave them unreadable. */
  @media (forced-colors: active) {
    display: none;
  }
`;

// The veil: a light darkening of the whole picture with one wide fall across
// it, from the side the words stand on, as the homepage's hero has (the
// user, 2026-12-17: "lighter veil with one wide soft fall", after a flat
// one cost 0.63 over every pixel of both frames). The fall is heavier here
// than on the hero, because this picture holds a white A4 sheet exactly
// where the words fall - an area at the full white, not a speck of it - and
// it lets the right of the frame, where I am and where the words never go,
// stay near the picture's own light. It has no edge anywhere: that is what
// parted the fall from the pool of 2026-12-15, and the pool from the slab
// before it.
//
// Three layers stand on the flat one. The fall is for the band's own words,
// which from 992px are set in by heroIndent and reach at most 57% across,
// measured. The other two are the header's, and neither is under the band's
// words: the strip through the bar's height, since the links reach 95%
// across, and the top-right corner, where the window behind him is blown to
// white and no veil of any even weight carries white text over it.
//
// The veil is the whole of the words' contrast, so what it costs is
// measured on the built page, glyph by glyph; see page-design.md.
export const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background-color: ${veil(0.45)};
  background-repeat: no-repeat;
  background-image:
    /* The window behind the header's links. */
    radial-gradient(
      ellipse 58% 44% at 100% 0%,
      ${veil(0.3)} 0%,
      ${veil(0.12)} 40%,
      ${veil(0)} 70%
    ),
    /* The header's words, through the bar's own height. */
    linear-gradient(
        180deg,
        ${veil(0.52)} 0,
        ${veil(0.48)} 120px,
        ${veil(0)} 180px
      ),
    /* The one wide fall, holding its weight past the words' far edge and
       clear before the frame's right third. */
    linear-gradient(
        90deg,
        ${veil(0.4)} 0,
        ${veil(0.4)} 50%,
        ${veil(0.38)} 60%,
        ${veil(0.28)} 78%,
        ${veil(0.08)} 90%,
        ${veil(0)} 97%
      );

  /* Below 992px all three go, as on the homepage's hero and for the same
     word of his: from the width the hamburger appears at, the links are in
     the menu and the menu button paints its own fill, so the only thing
     left on the picture is the wordmark, and the band's words cross the
     whole band, where the fall would have nowhere to be light. One flat
     veil carries the lot: the wordmark keeps 5.14:1 white and 3.70:1
     Wasabi at its worst (768px) against the 3:1 its 24px bold letters ask.
     Measure it again if this frame changes: the margin here is a fifth of
     the hero's. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    background-color: ${veil(0.63)};
    background-image: none;
  }

  @media (forced-colors: active) {
    display: none;
  }
`;

// The words, set in from the page's own column and no wider than the veil is
// heavy: the heading breaks onto its second line well inside it, so nothing
// is ever read against the clear half of the picture.
//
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

  /* Below 992px the band is narrow and he fills the half the words would
     move into: the indent goes, and the words keep the column's own edge,
     as they did before (the user: on phones leave it as it is). */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-left: ${({ theme }) => theme.layout.gutter.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-left: ${({ theme }) => theme.layout.gutter.mobile}px;
  }
`;

export const Title = styled(PageTitle)`
  max-width: 560px;
  color: ${({ theme }) => theme.colors.brand.text};

  /* The accent on a dark block is Wasabi in both themes: the light theme's
     olive is 2.97:1 on Plum Noir. */
  ${BigLineMark} {
    color: ${({ theme }) => theme.colors.brand.accent};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    max-width: 18ch;
  }
`;

// One sentence under it, white as the heading: over a photograph the muted
// colour has no fixed background to be measured against. Its measure is
// shorter than a page's lead (40ch, balanced into two even lines) because
// the words are set in from the column: at 46ch the first line reached the
// plant on the window sill, a near-white thing no veil can carry white text
// over (3.7:1 measured there).
export const Lead = styled(PageLead)`
  max-width: 40ch;
  text-wrap: balance;
  color: ${({ theme }) => theme.colors.brand.text};

  /* No indent below 992px, so the lead keeps a page's own measure there. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    max-width: 46ch;
    text-wrap: wrap;
  }
`;
