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
  /* As the homepage's hero since 2026-12-15, at the user's word: the
     darkening is a pool around the words, not a fall across the picture.
     Two things here are not the words themselves and are kept all the
     same, since each carries text: the shallow strip for the header, and
     the top-right corner, where the window behind him is blown white and
     the header's links stand on it. Everything else – his face, the
     letter, the desk – is the photograph untouched. Measured glyph by
     glyph on the built page; see page-design.md. */
  background-repeat: no-repeat;
  background-image:
    /* The window behind the header's links. */
    radial-gradient(
      ellipse 58% 44% at 100% 0%,
      ${veil(0.72)} 0%,
      ${veil(0.5)} 48%,
      ${veil(0.12)} 78%,
      ${veil(0)} 100%
    ),
    /* The header's words. The strip holds its weight through the bar's own
       height (144px) rather than fading from the window's top edge: the links
       sit at the bar's foot, and "Experience" stood at 3.92:1 over a bright
       patch of the window while every line above it passed, which is what measuring
       each link rather than the first one alone showed. */
    linear-gradient(
        180deg,
        ${veil(0.86)} 0,
        ${veil(0.84)} 120px,
        ${veil(0.6)} 165px,
        ${veil(0.22)} 205px,
        ${veil(0)} 245px
      ),
    /* The words' own pool. */
    radial-gradient(
        ellipse 44% 46% at 26% 50%,
        ${veil(0.9)} 0%,
        ${veil(0.86)} 28%,
        ${veil(0.7)} 50%,
        ${veil(0.42)} 68%,
        ${veil(0.16)} 84%,
        ${veil(0)} 100%
      );

  /* Narrower than a desktop the picture is barely magnified and the letter
     rises towards the words, so the pool widens and holds its weight a
     little longer. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    background-image:
      radial-gradient(
        ellipse 58% 44% at 100% 0%,
        ${veil(0.7)} 0%,
        ${veil(0.42)} 48%,
        ${veil(0.12)} 78%,
        ${veil(0)} 100%
      ),
      linear-gradient(
        180deg,
        ${veil(0.66)} 0,
        ${veil(0.38)} 84px,
        ${veil(0.1)} 144px,
        ${veil(0)} 190px
      ),
      radial-gradient(
        ellipse 54% 50% at 28% 50%,
        ${veil(0.92)} 0%,
        ${veil(0.88)} 30%,
        ${veil(0.72)} 52%,
        ${veil(0.44)} 70%,
        ${veil(0.16)} 86%,
        ${veil(0)} 100%
      );
  }

  /* On a tablet the words are one column over the picture. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    background-image:
      linear-gradient(
        180deg,
        ${veil(0.64)} 0,
        ${veil(0.34)} 80px,
        ${veil(0)} 170px
      ),
      radial-gradient(
        ellipse 80% 52% at 32% 54%,
        ${veil(0.9)} 0%,
        ${veil(0.86)} 34%,
        ${veil(0.68)} 56%,
        ${veil(0.36)} 74%,
        ${veil(0.12)} 88%,
        ${veil(0)} 100%
      );
  }

  /* On a phone the words take the foot and the faces keep the top. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    background-image:
      linear-gradient(
        180deg,
        ${veil(0.5)} 0,
        ${veil(0.24)} 72px,
        ${veil(0)} 150px
      ),
      linear-gradient(
        180deg,
        ${veil(0)} 0,
        ${veil(0)} 24%,
        ${veil(0.48)} 38%,
        ${veil(0.88)} 52%,
        ${veil(0.94)} 70%,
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
