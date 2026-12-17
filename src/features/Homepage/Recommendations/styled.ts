import styled, { css, keyframes } from "styled-components";
import { cornerCircle } from "../Section";
import { columns } from "./layout";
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

// The nine, in rows of three from 1200px, **two to a row on tablets and
// one on phones since 2026-12-16** (the user: two cards on tablets, three
// in a row on larger screens): the three that lead, then the other six,
// each part newest first. The cards of a row are as tall as each other,
// their buttons level at the bottom, and they stay that way whichever one
// is open. Three cards share the content column from 1200px, where each
// has about 352px, and 371px once the column reaches its full 1160px; at
// 992px, where the row of three used to start, each would have had 293px,
// too narrow for a byline of two lines and a quote, which is why the pair
// reaches up to tabletHorizontalMax rather than stopping at 991px, as
// Skills' columns do.
//
// **Six columns, not three, since 2026-12-16** (the user): a row holds
// three cards at two columns each, two cards at three, or one card across
// all six, so an open card can take a whole row and the two that shared
// that row can share one of their own, with no fraction of a column
// anywhere. Each card's place is worked out in `layout.ts`; the grid
// itself only says how wide a column is. The rules that kept a card
// from stretching into the space beside an open one went with it: nothing
// stands beside an open card now.
//
// It opens the page's body, which brings no padding of its own above it
// (Body $flush), so the section's own opening stands over it.
export const List = styled.ul`
  display: grid;
  grid-template-columns: repeat(${columns}, minmax(0, 1fr));
  align-items: stretch;
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    /* One column, at most 640px wide (a card across the whole width left a
       short quote alone in a sea of white), centred where there is room
       beside it (the user, 2026-11-30). A phone is narrower than 640px, so
       there it fills the width; the cap holds a landscape phone, the one
       width left where a card stands on its own. It ran to
       tabletVerticalMax until 2026-12-16, while tablets had one card a
       row. */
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
export const Item = styled.li<{
  $order: number;
  $pairOrder: number;
  $span: number;
}>`
  display: flex;
  flex-direction: column;
  /* Its place in the grid, worked out in layout.ts: how many of the six
     columns it takes (two in a row of three, three in a row of two, all
     six when it is the open card), and where it stands, which changes only
     inside the open card's own row — it leads that row, or ends it in the
     last row. Both are for rows of three, so from 1200px: the two widths
     below it set their own spans and keep the list's own order. */
  grid-column: span ${({ $span }) => $span};
  order: ${({ $order }) => $order};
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

  /* Two to a row on tablets (the user, 2026-12-16): three of the six
     columns each, and the pair's own order from layout.ts, where the open
     card leads and the card it shared the row with drops under it. */
  @media (max-width: ${({ theme }) =>
      theme.breakpoints.tabletHorizontalMax}px) {
    grid-column: span ${columns / 2};
    order: ${({ $pairOrder }) => $pairOrder};

    /* The open card takes the whole row, so nothing stands beside it and
       is stretched to its height (the cards of a row are as tall as the
       tallest). It leads its pair, by $pairOrder above, and the card it
       shared the row with drops under it and shares the next row with the
       one that followed it, so no row is left part empty. */
    &[data-open] {
      grid-column: span ${columns};
    }
  }

  /* **One card under another on a phone** (the user, 2026-12-16), every
     card as wide as the page's column, in the order the page is written
     in: a pair's swap would put an open card above the one it was written
     after. The open card's own rule is undone here too, and must be: the
     span of six columns it takes in a row would make five implicit columns
     of this one-column grid, which left the cards beside one another as
     soon as one was opened. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    order: 0;
    padding: 24px 20px;
    background-image: ${({ theme }) =>
      cornerCircle(
        theme.colors.quoteCardMark,
        60,
        "calc(100% - 18px)",
        "calc(100% - 6px)",
      )};

    /* Both selectors, so the open card's span is undone with the same
       weight as the rule that set it. */
    &,
    &[data-open] {
      grid-column: auto;
    }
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
     where a card is wide: an open one, and a phone's full-width card.
     **The whole text is the
     size of the pull-quote it replaces** (the user, 2026-12-16: the words
     were smaller once a card was opened — 16px under the pull-quote's
     18px); the line-height stays the looser one, for a text of several
     paragraphs. */
  blockquote p {
    max-width: 70ch;
    margin: 0;
    font-size: 18px;
    line-height: 1.7;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    blockquote p {
      font-size: 17px;
    }
  }

  blockquote p + p {
    margin-top: 0.75em;
  }

  /* **Open, across the whole row** (the user, 2026-12-16): who wrote it
     stands first and the words begin under the name and the job, right
     across the card — one continuous text with its paragraphs, no columns
     and nothing beside it. The byline floated to the left for an hour that
     day, with the words running round it, and he had it set back above
     them: a reference is read from its writer down.

     **The words take the card's whole width**: the 70 characters a line a
     closed card reads at are lifted here, so nothing is left clear on the
     right of a card as wide as the page. */
  ${Item}[data-open] & {
    margin-bottom: 24px;
  }

  ${Item}[data-open] & blockquote p {
    max-width: none;
  }

  /* Where a pointer can hover, as the card's own relief: a touch would
     leave the words large. The whole card opens, so the whole card
     answers. The open card is left at rest: its text is already there, and
     a block of nine paragraphs growing under the pointer reads as a
     wobble, not an answer. */
  @media (hover: hover) {
    ${Item}:hover:not([data-open]) & {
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

  /* Narrow enough that the closed card's spacing serves the open one too:
     an open card is the width of the page's own column here, not of three
     cards. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    ${Item}[data-open] & {
      margin-bottom: 16px;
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

  /* The byline keeps its place over the words on an open card too, with a
     little more air under it, since what follows is a long text and not one
     sentence (the user, 2026-12-16: the text begins under the name and the
     job). */
  ${Item}[data-open] & {
    margin-bottom: 20px;
  }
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

  /* The name is the colour the "Let’s talk" button is filled with (the
     user, 2026-12-16): quoteCardLink, the page's own accent, the olive in
     the light theme and Wasabi in the dark one, as "Read more" at the
     card's foot is, and a step darker or lighter under the pointer
     (quoteCardLinkHover). It was Wasabi in both themes for a few minutes
     that day, which is 1.30:1 on the light card and cannot be read there,
     and the headings' ink before that. It is not a link — the whole card
     is the control — so it carries no underline. */
  /* **The name grows with the screen since 2026-12-16** (the user: the
     letters were too small), and it is the largest thing on the card now,
     over the 18px of the quote: who wrote a reference is what a recruiter
     looks for first, which is why the byline leads the card at all. 24px
     where three cards share the row, 22px where two do, 20px on a phone,
     where the card is the width of the page's column. It was 18px, the
     quote's own size, from 2026-11-30.

     One name in nine, "Karthikeyan Palanivel", is too long for the narrow
     cards at these sizes (about 281px of a 243px line at 24px, by the
     font's own advance widths) and wraps onto a second line, the month
     holding its place on the first: a card's byline is a line taller
     there, so its quote starts a line lower, while the cards of the row
     stay as tall as each other and their buttons level. Drop the sizes a
     step if that card is to read like the rest. */
  strong {
    font-family: ${({ theme }) => theme.fontDisplay};
    font-size: 24px;
    font-weight: 600;
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.quoteCardLink};
    transition: color 0.2s;
  }

  /* Two cards to a row, and one on a phone: the line is shorter, so the
     name steps down with it. */
  @media (max-width: ${({ theme }) =>
      theme.breakpoints.tabletHorizontalMax}px) {
    strong {
      font-size: 22px;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    strong {
      font-size: 20px;
    }
  }

  @media (hover: hover) {
    ${Item}:hover & strong {
      color: ${({ theme }) => theme.colors.quoteCardLinkHover};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    strong {
      transition: none;
    }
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

// The whole text as one read, paragraph after paragraph, however wide the
// card is (the user, 2026-12-16): it is never set in columns, which would
// send the eye back up the card half way through someone's words. Its
// measure is the 70 characters a line the figure sets on every paragraph.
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
  color: ${({ theme }) => theme.colors.quoteCardLink};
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
      color: ${({ theme }) => theme.colors.quoteCardLinkHover};
      text-decoration-color: ${({ theme }) => theme.colors.quoteCardLinkHover};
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
