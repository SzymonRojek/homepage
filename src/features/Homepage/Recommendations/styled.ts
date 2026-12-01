import styled, { css, keyframes } from "styled-components";
import { Button, secondaryButton } from "../ButtonLink";
import { cornerCircle } from "../Section";
import ChevronDown from "./chevron.svg?react";

// What opens (the six cards, a card's full text) fades in and rises a few
// pixels, so it arrives rather than appears; at once with reduced motion.
// Only what the visitor opens: nothing shown on load fades, so the build's
// copy is never redrawn.
const arrive = keyframes`
  from {
    opacity: 0;
    transform: translateY(6px);
  }

  to {
    opacity: 1;
    transform: none;
  }
`;

const arrives = css`
  animation: ${arrive} 0.25s ease-out;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// Under the cards, on their left edge: the button that shows the other
// six.
export const More = styled.div`
  margin-top: 32px;

  /* With the cards' column centred, the button keeps to its left edge. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    max-width: 640px;
    margin: 32px auto 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 24px;
  }
`;

// A secondary button (the card colour with a thin border), as Demo and Code.
export const ShowAll = styled(Button)`
  padding: 11px 23px;
  ${secondaryButton}

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 9px 17px;
  }
`;

// The nine, in rows of three, one column up to tabletVerticalMax: the
// featured three, then the other six, each part newest first. Closed,
// the cards of a row are as tall as each other, their buttons level at the
// bottom. Open, a card grows downwards and the others in its row keep their
// own height rather than stretching into empty cards: rows are found by
// place (1, 4, 7 start them). Without :has() the others stretch, and
// nothing breaks.
export const List = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 24px;
  /* Room under the section's big line, so it stands on its own above the
     cards. */
  margin: 48px 0 0;
  padding: 0;
  list-style: none;

  /* The six "Show all" reveals fade in as they appear: the cards from the
     fourth on, after the featured three, which are there from the first
     paint and never move. */
  & > li:nth-child(n + 4) {
    ${arrives}
  }

  & > li:nth-child(3n + 1):has(+ li[data-open]),
  & > li:nth-child(3n + 1):has(+ li + li[data-open]),
  & > li[data-open] + li:nth-child(3n + 2),
  & > li:nth-child(3n + 2):has(+ li[data-open]),
  & > li[data-open] + li:nth-child(3n + 3),
  & > li[data-open] + li + li:nth-child(3n + 3) {
    align-self: start;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    /* One column, at most 640px wide (a card across a tablet's whole
       width left a short quote alone in a sea of white), centred where
       there is room beside it (the user, 2026-11-30). A phone is narrower
       than 640px, so there it fills the width. */
    max-width: 640px;
    margin: 40px auto 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 32px;
  }
`;

// A card: a column, so the button can sit at the bottom of a stretched
// card. No border: the card's colour carries it on the band (white on
// lavender, the card colour in the dark theme), as on the reference page.
// One of the six stays in the page until "Show all", for search engines
// and AI tools that read the HTML, hidden with CSS, not the hidden
// attribute, which some of them skip (as a closed case study is).
//
// A faint circle of the accent sits in each card's bottom-right corner, cut
// by its edges, in the same place and size as the one in the website's
// project card (the user, 2026-12-01: there, like the projects', and
// quiet): a
// pale olive on white, a whisper of Wasabi on the dark card. Decoration
// only; the source line over it keeps AA (7.8:1, 6.0:1).
export const Item = styled.li<{ $shown: boolean }>`
  display: ${({ $shown }) => ($shown ? "flex" : "none")};
  flex-direction: column;
  padding: 32px;
  background-color: ${({ theme }) => theme.colors.quoteCard};
  background-image: ${({ theme }) =>
    cornerCircle(
      theme.colors.quoteCardMark,
      90,
      "calc(100% - 40px)",
      "calc(100% - 20px)",
    )};
  background-repeat: no-repeat;
  border-radius: ${({ theme }) => theme.borderRadius};

  /* Forced colours would paint the circle as a disc of the text colour. */
  @media (forced-colors: active) {
    background-image: none;
  }

  /* Focus lands on the first of the six when "Show all" reveals them: the
     ring follows the card's corners, just inside them. */
  &:focus-visible {
    outline-offset: -4px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 24px 20px;
    background-image: ${({ theme }) =>
      cornerCircle(
        theme.colors.quoteCardMark,
        60,
        "calc(100% - 18px)",
        "calc(100% - 6px)",
      )};
  }
`;

// Who first, then what, in a card: recruiters look for who wrote a
// recommendation (NN/g eyetracking), so the byline leads.
export const Quote = styled.figure`
  margin: 0 0 16px;

  blockquote {
    margin: 0;
  }

  /* About seventy characters a line at the most, for comfortable reading
     where one card fills the column (tablets). */
  blockquote p {
    max-width: 70ch;
    margin: 0;
    font-size: 16px;
    line-height: 1.7;
  }

  blockquote p + p {
    margin-top: 0.75em;
  }
`;

// The byline: the name with the month on its right, then the role; space,
// not a rule, parts it from the words. Every byline has the same shape, so
// the quotes of a row start level, however long a job title is.
export const Caption = styled.figcaption`
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
`;

// The name on the left, the month on the right of the same line (the
// user, 2026-11-30), level on their baselines. A long name wraps before
// the month gives way: the month never breaks.
export const NameRow = styled.span`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 2px;

  strong {
    font-family: ${({ theme }) => theme.fontDisplay};
    font-size: 18px;
    font-weight: 600;
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  time {
    flex-shrink: 0;
    white-space: nowrap;
  }
`;

export const RoleLine = styled.span`
  display: block;
`;

// While a card is closed, one or two of the writer's sentences: the display
// face, regular, 18px, in the headings' ink. Opened, the full text takes
// their place. Doubled
// class: the figure's paragraph rules would otherwise win.
export const PullQuote = styled.p<{ $shown: boolean }>`
  && {
    display: ${({ $shown }) => ($shown ? "block" : "none")};
    font-family: ${({ theme }) => theme.fontDisplay};
    font-size: 18px;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.textPrimary};

    @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
      font-size: 17px;
    }
  }
`;

export const FullText = styled.div<{ $shown: boolean }>`
  display: ${({ $shown }) => ($shown ? "block" : "none")};
  ${arrives}
`;

// The card's foot, pushed to its bottom so the feet of a row stand level:
// "Read more" on the left, where the words came from on the right (the
// user, 2026-11-30), on one line, level on their middles; on a card too
// narrow for both, the source drops under the button.
export const Foot = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  column-gap: 16px;
  margin-top: auto;
`;

// The card's own button, in the link colour with no fill: it opens the
// full text in place and says so (aria-expanded). 44px tall, a finger's
// width, though it reads as a line of text.
export const Toggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0;
  font-family: inherit;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  background: none;
  border: none;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
`;

// Where the words came from, in words, on the right of the card's foot:
// small and muted, a fact to check rather than a call to act.
export const Source = styled.span`
  font-size: 14px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
`;

// Points down while there is more to show and up once it is shown, as the
// projects' "Case study" button.
export const Chevron = styled(ChevronDown)<{ $expanded: boolean }>`
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  transform: rotate(${({ $expanded }) => ($expanded ? "180deg" : "0")});
  transition: transform 0.2s;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// The key words of a recommendation on a soft mint marker, so a skim of
// the full texts still reads as one story.
export const Highlight = styled.mark`
  padding: 1px 3px;
  color: inherit;
  background: ${({ theme }) => theme.colors.quoteHighlight};
  border-radius: 4px;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
`;
