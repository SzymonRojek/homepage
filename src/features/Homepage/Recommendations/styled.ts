import styled, { css, keyframes } from "styled-components";
import { cornerCircle } from "../Section";
import ChevronDown from "./chevron.svg?react";

// A card's full text fades in and rises a few pixels as it opens, so it
// arrives rather than appears; at once with reduced motion. Only what the
// visitor opens: nothing shown on load fades, so the build's copy is never
// redrawn. The six cards that "Show all references" revealed arrived the
// same way until 2026-12-13, when all nine came to stand on their own page
// from the first paint.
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

// The nine, in rows of three, one column up to tabletVerticalMax: the
// three that lead, then the other six, each part newest first. Closed,
// the cards of a row are as tall as each other, their buttons level at the
// bottom. Open, a card grows downwards and the others in its row keep their
// own height rather than stretching into empty cards: rows are found by
// place (1, 4, 7 start them). Without :has() the others stretch, and
// nothing breaks. It opens the page's body, which brings no padding of its
// own above it (Body $flush), so the section's own opening stands over it.
export const List = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;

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
    margin-inline: auto;
  }
`;

// A card: a column, so the button can sit at the bottom of a stretched
// card. No border, and since 2026-12-13 no band under it either: the cards
// stand on the page's own colour, which in the light theme is a step off
// their white, so **a shadow parts them from it** (the user, that day,
// asking for one after the band went; the page is otherwise flat, and only
// the filled header, the back-to-top button and How I test's four stages
// have a shadow). It is How I test's own relief, `story.raise`, so the two
// raised things on the site are raised the same way: a close shadow, a far
// one and a lit top, which in the dark theme, where a shadow hardly shows,
// carries the lift by itself. Under the pointer the card rises further
// (`raiseHigh`), as a stage does, and the hand says the whole card can be
// pressed (Card.tsx).
//
// A faint circle of the accent sits in each card's bottom-right corner, cut
// by its edges, in the same place and size as the one in the website's
// project card (the user, 2026-12-01: there, like the projects', and
// quiet): a
// pale olive on white, a whisper of Wasabi on the dark card. Decoration
// only; the source line over it keeps AA (7.8:1, 6.0:1).
export const Item = styled.li`
  display: flex;
  flex-direction: column;
  padding: 32px;
  cursor: pointer;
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
  box-shadow: ${({ theme }) => theme.colors.story.raise};
  transition: box-shadow 0.2s;

  /* Only where a pointer can hover: a touch would leave the card raised. */
  @media (hover: hover) {
    &:hover {
      box-shadow: ${({ theme }) => theme.colors.story.raiseHigh};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  /* Forced colours would paint the circle as a disc of the text colour. */
  @media (forced-colors: active) {
    background-image: none;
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
//
// Under the pointer the words grow by a fiftieth (the user, 2026-12-15),
// from the block's own centre, so even the longest open text grows a few
// pixels into the 16px under it and the card's padding over it rather than
// pushing the foot down. A transform, not a larger font size, which would
// re-wrap the lines and change the height of a whole row of cards.
export const Quote = styled.figure`
  margin: 0 0 16px;
  transition: transform 0.2s;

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

  /* Where a pointer can hover, as the card's own relief: a touch would
     leave the words large. The whole card opens, so the whole card
     answers. */
  @media (hover: hover) {
    ${Item}:hover & {
      transform: scale(1.02);
    }
  }

  /* Nothing grows with reduced motion: text that jumps to a new size is
     worse than no answer at all. */
  @media (prefers-reduced-motion: reduce) {
    transition: none;

    ${Item}:hover & {
      transform: none;
    }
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
//
// Under the pointer it takes the hover colour and a line fades in 4px
// under its words (the user, 2026-12-15): the underline's own colour
// rising from transparent, since `text-decoration` cannot be transitioned
// itself and a bar drawn under the words would be painted in the system's
// own background under forced colours. A pointer anywhere on the card
// lights it, not the button alone: the whole card is the control.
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
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 4px;
  background: none;
  border: none;
  cursor: pointer;
  transition:
    color 0.2s,
    text-decoration-color 0.2s;

  @media (hover: hover) {
    ${Item}:hover &,
    &:hover {
      color: ${({ theme }) => theme.colors.primaryHover};
      text-decoration-color: ${({ theme }) => theme.colors.primaryHover};
    }
  }

  /* The colour and the line arrive at once with reduced motion. */
  @media (prefers-reduced-motion: reduce) {
    transition: none;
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
