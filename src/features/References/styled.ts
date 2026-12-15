import styled from "styled-components";
import type { DefaultTheme } from "styled-components";
import a from "color-alpha";
import { contentColumn, heroIndent } from "../../core/App/contentColumn";
import { waveHeight } from "../Homepage/Wave";
import { BigLineMark } from "../Homepage/Section";
import { Lead as PageLead, Title as PageTitle } from "../Page/styled";

// The references page opens on a photograph instead of the hero's band (the
// user, 2026-12-15, after terraquest.co.uk): the picture fills the band, a
// Plum Noir veil lies over it, heaviest where the words are, and the heading
// stands on it in white with its last words in Wasabi. The band's faint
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
     down ("terraquest has a great solution"). What lets the words come
     down is the picture, not the veil: the three filament bulbs behind the
     glass, blown white in the frame and right at their height, are blurred
     out in me-references.webp. */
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

  /* On a phone the words sit at the foot and the veil is heaviest there, so
     the faces keep the top of the band: at that width the picture has room
     for one or the other, not both. */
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
  /* The frame is mirrored (the user, 2026-12-15: "let me be on the right"),
     so the two of them read from the veil outwards – the letter and the
     laptop under the words, his face in the clear half. The band is a
     letterbox and the picture is 3:2, so a wide window crops it from the
     top and bottom alone and this is the band it keeps. */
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

// The veil, as the reference page's: a Plum Noir gradient over the picture,
// heavy where the heading is and clear where his face is, with a second one
// across the top so the header's own words keep their contrast over the
// window the mirrored frame puts behind them. Decoration, and drawn, never
// an element with a colour of its own.
export const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background-image:
    /* The top-right corner, which the mirrored frame fills with the window
       behind him: blown white in places, and the header's links stand on
       it. A corner rather than a heavier top fade, so the middle of the
       band keeps the picture. */
    radial-gradient(
      ellipse 55% 42% at 100% 0%,
      ${veil(0.6)} 0%,
      ${veil(0.32)} 45%,
      ${veil(0)} 100%
    ),
    /* The header's own strip. */
    linear-gradient(
        180deg,
        ${veil(0.8)} 0,
        ${veil(0.56)} 110px,
        ${veil(0.14)} 200px,
        ${veil(0)} 280px
      ),
    /* The fade itself, one fall from the words to his face: the reference
       page's own shape (90deg, heaviest at the edge, nothing by the far
       side), held up where the words are and clear from 60% on. */
    linear-gradient(
        90deg,
        ${veil(0.88)} 0%,
        ${veil(0.75)} 24%,
        ${veil(0.57)} 45%,
        ${veil(0.26)} 62%,
        ${veil(0.06)} 78%,
        ${veil(0)} 90%
      );

  /* Narrower than a desktop the picture is barely magnified, so the letter
     rises to where the words are: a pool in the bottom-left corner carries
     them there, and the fade itself stays as it is. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    background-image:
      radial-gradient(
        ellipse 60% 45% at 100% 0%,
        ${veil(0.62)} 0%,
        ${veil(0.34)} 45%,
        ${veil(0)} 100%
      ),
      radial-gradient(
        ellipse 70% 58% at 0% 100%,
        ${veil(0.72)} 0%,
        ${veil(0.46)} 50%,
        ${veil(0)} 100%
      ),
      linear-gradient(
        180deg,
        ${veil(0.8)} 0,
        ${veil(0.56)} 104px,
        ${veil(0.14)} 190px,
        ${veil(0)} 260px
      ),
      linear-gradient(
        90deg,
        ${veil(0.88)} 0%,
        ${veil(0.76)} 28%,
        ${veil(0.57)} 50%,
        ${veil(0.26)} 66%,
        ${veil(0.06)} 80%,
        ${veil(0)} 92%
      );
  }

  /* On a tablet the band is one column of words over the picture: the pool
     takes the whole foot. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    background-image:
      linear-gradient(
        180deg,
        ${veil(0.78)} 0,
        ${veil(0.5)} 96px,
        ${veil(0.26)} 40%,
        ${veil(0.6)} 100%
      ),
      linear-gradient(
        90deg,
        ${veil(0.86)} 0%,
        ${veil(0.68)} 40%,
        ${veil(0.34)} 68%,
        ${veil(0.14)} 100%
      );
  }

  /* On a phone it is the other way up: light over his face at the top,
     heavy under the words at the foot, since at that width the picture has
     room for one or the other and a face is what reads at a glance. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    background-image: linear-gradient(
      180deg,
      ${veil(0.6)} 0,
      ${veil(0.26)} 20%,
      ${veil(0.44)} 42%,
      ${veil(0.9)} 66%,
      ${veil(0.95)} 100%
    );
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
