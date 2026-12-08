import styled, { css } from "styled-components";
import { BandSection } from "../Section";
import { StoryTitle } from "../HowITest/styled";

// The second section since 2026-11-27, under How I test: a pale Wasabi in
// the light theme (since 2026-12-08; Plum Noir until then), a plum a step
// up from the page in the dark one. It follows a band, so
// ".section-band + &" already closes the gap and the two meet edge to edge.
// Its colours come from theme.colors.ai.
export const Block = styled(BandSection)`
  color: ${({ theme }) => theme.colors.ai.text};
`;

// The section's big line, as "Beyond the obvious bugs" opens How I test.
export const Heading = styled(StoryTitle)`
  max-width: 13em;
  color: ${({ theme }) => theme.colors.ai.text};

  /* "mine" on a block of the accent, like "green" in the hero: the olive
     with white letters in the light theme, Wasabi with dark ones in the
     dark. */
  em {
    display: inline-block;
    padding: 0 0.2em;
    color: ${({ theme }) => theme.colors.ai.onAccent};
    background: ${({ theme }) => theme.colors.ai.accent};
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
