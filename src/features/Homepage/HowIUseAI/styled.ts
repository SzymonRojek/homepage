import styled, { css } from "styled-components";
import type { DefaultTheme } from "styled-components";
import a from "color-alpha";
import { BandSection, sectionOpening } from "../Section";
import { StoryTitle } from "../HowITest/styled";
import { contentColumn, heroIndent } from "../../../core/App/contentColumn";
import { waveHeight } from "../Wave";

// The second section since 2026-11-27, under How I test: a pale Wasabi in
// the light theme (since 2026-12-08; Plum Noir until then), a plum a step
// up from the page in the dark one. It follows a band, so
// ".section-band + &" already closes the gap and the two meet edge to edge.
// Its colours come from theme.colors.ai.
//
// Since 2026-12-18 it opens on the photograph of my two screens, which
// stood between this section and How I test as a strip of its own from
// 2026-12-15 (the user: make the desk picture this section's hero, with the
// big line on it and a wave along its foot). The picture has not moved on
// the page – it is the same full-bleed photograph in the same place – it
// has taken the section's words on to it and ends in a swell instead of a
// straight edge. So the band's own opening padding goes: the photograph is
// the opening.
export const Block = styled(BandSection)`
  color: ${({ theme }) => theme.colors.ai.text};
  padding-top: 0;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-top: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-top: 0;
  }
`;

// The veil over the photograph, in the colour every dark block on the site
// is painted in. What it has to carry here is one line of large type, so it
// asks less of the picture than the hero's does of its own; the weight is
// measured on the built page all the same, since what is under the words is
// a photograph's colours and not a token's.
const veil =
  (alpha: number) =>
  ({ theme }: { theme: DefaultTheme }) =>
    a(theme.colors.brand.dark, alpha);

// The band: the picture, its veil, the line on it and the wave over its
// foot. It breaks out of the section's column to the window's edges, as the
// strip it replaces did, and it is shorter than the two bands that open a
// page - the hero is 640 to 720px and the references band 620 to 700 - since
// this one opens a section inside a page, not the page itself.
export const PhotoBand = styled.div`
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  min-height: clamp(420px, 34vw, 560px);
  margin-inline: calc(50% - 50vw);
  margin-bottom: ${({ theme }) =>
    theme.layout.section.desktop + sectionOpening.desktop}px;
  padding-top: 40px;
  padding-bottom: calc(${waveHeight} + 40px);
  /* Under the picture until it arrives, so the white line is never drawn on
     the band's own pale colour. */
  background-color: ${({ theme }) => theme.colors.brand.dark};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    min-height: 400px;
    margin-bottom: ${({ theme }) =>
      theme.layout.section.desktop + sectionOpening.tablet}px;
  }

  /* On a phone the band takes the frame's own shape, so the whole picture
     is on screen and nothing is cut from the sides: the man at the desk is
     in the right-hand third, and a side crop takes his head off the page
     (the user, 2026-12-15). A band wider than the frame crops the top and
     the bottom, which is what every width from 768px up does; a band
     narrower than it crops the sides instead, and a 360px band did at
     every phone width (26% of the frame's width gone at 390px, through his
     head). The phone copy is 860x587, so this is the height the strip had
     here before the band came, 266px at 390px. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    min-height: calc(100vw * 587 / 860);
    margin-bottom: ${({ theme }) =>
      theme.layout.section.mobile + sectionOpening.mobile}px;
    padding-bottom: calc(${waveHeight} + 32px);
  }
`;

// The photograph, filling the band. The frame is 1216×830 and the band is
// far wider than it is tall, so the crop is vertical: a quarter of what is
// left over comes off the top, the wall above the screens, and the rest off
// the bottom, the keyboard and the laptop, which keeps both screens and the
// finger on the line of code in the middle of the band. Never off the
// sides, where I am (the user, 2026-12-15).
export const Shot = styled.img`
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 25%;
`;

// The veil: flat over the whole picture, since the one thing standing on it
// is the band's own line and it crosses the frame's brightest part, the
// dashboard. See .claude/rules/page-design.md for what it measures.
export const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background-color: ${veil(0.55)};

  @media (forced-colors: active) {
    display: none;
  }
`;

// The line under the big one, as the references band has one under its
// heading: what it adds is why the judgement is his, which the rows below
// never say. Its measure is the references lead's, balanced into even
// lines, and it is white on the veil, not muted: over a photograph a muted
// colour has no fixed background to be measured against.
export const PhotoLead = styled.p`
  max-width: 40ch;
  margin: 16px 0 0;
  font-size: 20px;
  line-height: 1.6;
  text-wrap: balance;
  color: ${({ theme }) => theme.colors.brand.text};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    max-width: 46ch;
    text-wrap: wrap;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 12px;
    font-size: 17px;
  }
`;

// The line, set in from the page's own column as the hero's words and the
// references band's are, from one place so the three cannot drift apart.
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

// The section's big line, as "Beyond the obvious bugs" opens How I test.
export const Heading = styled(StoryTitle)`
  max-width: 13em;
  /* White, since it stands on the photograph under its veil. */
  color: ${({ theme }) => theme.colors.brand.text};

  /* "mine" on a block of the accent, like "green" in the hero. On the
     photograph that is Wasabi with the dark page's ink in both themes, as
     every dark block on the site takes: the light theme's olive is 2.97:1
     on Plum Noir. */
  em {
    display: inline-block;
    padding: 0 0.2em;
    color: ${({ theme }) => theme.colors.brand.onAccent};
    background: ${({ theme }) => theme.colors.brand.accent};
    border-radius: 0.14em;
  }

  /* StoryTitle is an h3 and takes the display face from the global h1-h4
     rule; this one renders as a <p>, so it has to ask for it. Without this
     it fell back to the body face, rewrapped when the real font arrived
     and shifted the page by 0.053 (e2e/fonts.spec.ts, 2026-10-20, with the
     fonts of that time; one family serves both now, and the rule stays in
     case they part again). */
  font-family: ${({ theme }) => theme.fontDisplay};

  /* StoryTitle sizes itself from 100cqi on phones, but that needs a
     container-type ancestor, which How I test has (Story) and this section
     does not: cqi then resolved against the viewport (390px) rather than the
     column (358px), so the line came out ~2px too wide, wrapped in the real
     font and not in the fallback, and the page moved by 0.055
     (e2e/fonts.spec.ts, 2026-10-20). The column, explicitly: the gutters are
     16px a side. Anything up to 12.3em fits on one line at this divisor;
     the line is 11.62em in Poppins Semibold (from the font's advance
     widths, 2026-11-29) and the block's padding adds 0.4em. Work it out
     again whenever the line or the font changes, and let e2e/fonts.spec.ts
     confirm it. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: min(32px, calc((100vw - 32px) / 12.5));
  }
`;

// Visually hidden, still read: the parts' names on wider screens, where
// the column names above say them once for the eye.
const visuallyHidden = css`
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

// The four rows, three columns from 992px: my part in a few words, what the
// tool does, what I do (3 : 4 : 5, so my side is the widest). Parted by
// hairlines and nothing else: no cards, no numbers, no labels on every line.
const columns = css`
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 4fr) minmax(0, 5fr);
  column-gap: 40px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    column-gap: 32px;
  }
`;

export const Ledger = styled.div`
  margin-top: 48px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    margin-top: 36px;
  }
`;

// The column names, once, over the agent's and my columns.
export const ColumnNames = styled.div`
  ${columns};
  padding-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.ai.quiet};

  /* "Me" in Wasabi, as "mine" in the big line (the user, 2026-12-01). */
  span:last-child {
    color: ${({ theme }) => theme.colors.ai.accent};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: none;
  }
`;

export const Row = styled.div`
  ${columns};
  align-items: baseline;
  padding: 28px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.ai.line};

  /* No line under the last row (the user, 2026-12-01): the band's wave
     closes the section. */
  &:last-child {
    padding-bottom: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 12px;
    padding: 24px 0;
  }
`;

// My part in a few words: what a visitor who skims takes away.
export const Lead = styled.h3`
  margin: 0;
  font-size: 24px;
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.ai.text};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 21px;
  }
`;

// What the tool does: the machine's voice, in the system's monospace, as
// the CI terminal in Projects, smaller and quieter (8.2:1 on the band).
export const Agent = styled.p`
  margin: 0;
  font-family: ${({ theme }) => theme.fontMono};
  font-size: 14px;
  line-height: 1.65;
  color: ${({ theme }) => theme.colors.ai.quiet};
`;

// What I do: the page's own face, larger and white, the side the eye
// lands on.
export const Me = styled.p`
  margin: 0;
  font-size: 18px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.ai.body};

  /* Its name, where it shows, in Wasabi like the column's "Me". */
  > span {
    color: ${({ theme }) => theme.colors.ai.accent};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    font-size: 17px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 16px;
  }
`;

// "The agent" and "Me" in each row: read by screen readers everywhere, and
// on screen when the rows stack, as a small line over each part.
export const PartName = styled.span`
  ${visuallyHidden};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    position: static;
    display: block;
    width: auto;
    height: auto;
    margin: 0 0 4px;
    overflow: visible;
    clip-path: none;
    white-space: normal;
    font-family: ${({ theme }) => theme.fontBody};
    font-size: 13px;
    font-weight: 600;
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.ai.quiet};
  }
`;
