import styled, { css } from "styled-components";
import { EmailMark } from "./EmailMark";
import LinkedInMark from "./linkedin.svg?react";

// The full recommendations as cards in two columns that fill like a wall of
// bricks: each column stacks its own cards, so a long one never leaves a gap
// beside a short one, and no text is cut. The newest two sit side by side at
// the top, and the rest are split so the columns end as close together as
// they can (balanceColumns). On tablets and
// phones the columns step aside (display: contents) and the cards follow one
// another, newest first, in one column.
export const List = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  align-items: start;
  gap: 24px;
  /* Room under the big line, so it stands on its own above the cards. */
  margin-top: 48px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: 1fr;
    gap: 16px;
    margin-top: 40px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 32px;
  }
`;

export const Column = styled.div`
  display: grid;
  gap: 24px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: contents;
  }
`;

export const Item = styled.div<{ $order: number }>`
  position: relative;
  /* Clips the watermark at the corner. */
  overflow: hidden;
  order: ${({ $order }) => $order};
  padding: 32px;
  /* No border: the card's colour carries it on the band (white on
     lavender, the card colour in the dark theme), as on the reference
     page. */
  background: ${({ theme }) => theme.colors.quoteCard};
  border-radius: ${({ theme }) => theme.borderRadius};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 22px 20px 24px;
  }
`;

// Who first, then what: recruiters look for who wrote a recommendation (NN/g
// eyetracking), so the byline leads, above a thin rule. The card already
// reads as a quote, so the text has no quotation marks.
export const Quote = styled.figure`
  position: relative;
  z-index: 1;
  margin: 0;

  blockquote {
    margin: 0;
  }

  blockquote p {
    margin: 0;
    font-size: 16px;
    line-height: 1.7;
  }

  blockquote p + p {
    margin-top: 0.75em;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    blockquote p {
      font-size: 16px;
    }
  }
`;

export const Caption = styled.figcaption`
  margin-bottom: 18px;
  padding-bottom: 16px;
  font-size: 15px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
  border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};

  strong {
    display: block;
    margin-bottom: 2px;
    font-family: ${({ theme }) => theme.fontDisplay};
    font-size: 18px;
    font-weight: 600;
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

// Under the name, the role and, after a dot, the month it was written, both
// on the left. The date never breaks from its dot.
export const RoleLine = styled.span`
  display: block;

  time {
    white-space: nowrap;
  }

  time::before {
    content: "·";
    margin: 0 8px;
  }
`;

// A faint mark in the card's top-right corner, like a watermark cut by the
// card's edge: it says where the words came from without pulling the eye
// from them. The text's own colour at low opacity, so it suits both
// themes; it sits behind the text (which keeps its contrast) and lets clicks
// through.
const watermark = css`
  position: absolute;
  z-index: 0;
  top: -10px;
  right: -10px;
  width: 84px;
  height: 84px;
  color: ${({ theme }) => theme.colors.textPrimary};
  opacity: 0.05;
  pointer-events: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    width: 64px;
    height: 64px;
  }
`;

export const Watermark = styled(LinkedInMark)`
  ${watermark}
`;

// The same mark for a recommendation that arrived by email instead (the
// at-sign tile, drawn in EmailMark.tsx, which takes a mask id of its own
// per card).
export const EmailWatermark = styled(EmailMark)`
  ${watermark}
`;

// The key words of a recommendation on a soft mint marker, so a skim of
// the cards reads as one story.
export const Highlight = styled.mark`
  padding: 1px 3px;
  color: inherit;
  background: ${({ theme }) => theme.colors.quoteHighlight};
  border-radius: 4px;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
`;
