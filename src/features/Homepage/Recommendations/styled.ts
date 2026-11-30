import styled, { css, keyframes } from "styled-components";
import { Button, secondaryButton } from "../ButtonLink";
import { EmailMark } from "./EmailMark";
import ChevronDown from "./chevron.svg?react";
import LinkedInMark from "./linkedin.svg?react";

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

// The quote the section opens on: no card, straight on the band.
export const LeadFigure = styled.figure`
  max-width: 880px;
  /* Centred on every screen wider than a phone, words and signature
     alike, as a quote that stands on its own is set (the user,
     2026-11-30); the cards under it keep the page's left edge. */
  margin: 0 auto;
  text-align: center;

  blockquote {
    margin: 0;
  }

  /* On phones, on the left edge with everything else. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin: 0;
    text-align: left;
  }
`;

// Jim's words, set as a person's rather than as a banner (the user,
// 2026-11-30, who found the big sans quote under a giant quotation mark
// read as made by AI): a book face in italic against the page's sans, the
// way magazines set a pull quote, regular rather than bold, at a size that
// speaks rather than shouts, its lines balanced. The system's own face
// (theme.fontQuote), so nothing is fetched and nothing moves.
export const LeadQuote = styled.p`
  max-width: 30em;
  margin: 0 auto;
  font-family: ${({ theme }) => theme.fontQuote};
  font-size: 34px;
  font-style: italic;
  font-weight: 400;
  line-height: 1.35;
  color: ${({ theme }) => theme.colors.textPrimary};
  text-wrap: balance;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    font-size: 29px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin: 0;
    font-size: 23px;
  }
`;

// Real quotation marks, in the brand blue (the soft blue in the dark
// theme), as the big lines mark their words. Where the quote sits on the
// left edge (phones), the opening one hangs in the margin, so
// the first letter stands on that edge like every other line, as
// typesetters hang punctuation (CSS hanging-punctuation is Safari's alone,
// so a negative margin does it). Centred, both marks sit in the line.
export const QuoteMark = styled.span<{ $opening: boolean }>`
  color: ${({ theme }) => theme.colors.quoteMark.text};
  ${({ $opening }) =>
    $opening &&
    css`
      @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
        margin-left: -0.42em;
      }
    `}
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
  /* Room under the lead's signature, so the quote and its writer stand on
     their own and the cards read as the next thing, not part of them (32px
     ran them together, the user said, 2026-11-30). */
  margin: 64px 0 0;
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
       there is room beside it, under the centred quote (the user,
       2026-11-30). A phone is narrower than 640px, so there it fills the
       width. */
    max-width: 640px;
    margin: 48px auto 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 40px;
  }
`;

// A card: a column, so the button can sit at the bottom of a stretched
// card. No border: the card's colour carries it on the band (white on
// lavender, the card colour in the dark theme), as on the reference page.
// One of the six stays in the page until "Show all", for search engines
// and AI tools that read the HTML, hidden with CSS, not the hidden
// attribute, which some of them skip (as a closed case study is).
export const Item = styled.li<{ $shown: boolean }>`
  display: ${({ $shown }) => ($shown ? "flex" : "none")};
  flex-direction: column;
  padding: 32px;
  background: ${({ theme }) => theme.colors.quoteCard};
  border-radius: ${({ theme }) => theme.borderRadius};

  /* Focus lands on the first of the six when "Show all" reveals them: the
     ring follows the card's corners, just inside them. */
  &:focus-visible {
    outline-offset: -4px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 24px 20px;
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

// The name over the role and month; space, not a rule, parts it from the
// words. As the lead's signature, under the words, a dash before the name.
export const Caption = styled.figcaption<{ $signature: boolean }>`
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};

  strong {
    display: block;
    margin-bottom: 2px;
    font-family: ${({ theme }) => theme.fontDisplay};
    font-size: 18px;
    font-weight: 600;
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  ${({ $signature }) =>
    $signature &&
    css`
      margin: 24px 0 0;

      strong::before {
        content: "— ";
      }
    `}
`;

// Under the name, the role, then the month it was written and where the
// words came from, all on the left. In a card the month has a line of its
// own, so every byline has the same shape and the quotes of a row start
// level, however long a job title is; the lead's signature, with the whole
// width, keeps them on one line, parted by a dot. The month never breaks
// from its mark.
export const RoleLine = styled.span`
  display: block;
`;

export const Dated = styled.span<{ $inline: boolean }>`
  display: ${({ $inline }) => ($inline ? "inline" : "block")};
  white-space: nowrap;
`;

// While a card is closed, one or two of the writer's sentences: the display
// face, regular, 18px, in the headings' ink, calm under the lead quote;
// alone is semibold. Opened, the full text takes their place. Doubled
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

// The card's own button under the text, in the link colour with no fill: it
// opens the full text in place and says so (aria-expanded). 44px tall, a
// finger's width, though it reads as a line of text. Pushed to the card's
// bottom, so the buttons of a row stand level.
export const Toggle = styled.button`
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  margin-top: auto;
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

// Where the words came from: a small mark after the date, in the date's
// muted colour, faint, the same in the lead and the cards. It was a faint
// watermark cut by each card's top-right corner until 2026-11-30, when, on
// the shorter cards, it read as a clipped grey square.
const sourceMark = css`
  width: 12px;
  height: 12px;
  margin-left: 8px;
  vertical-align: -1px;
  /* A whisper: at full strength the solid tile read as a dark square. */
  opacity: 0.6;
`;

export const LinkedInSource = styled(LinkedInMark)`
  ${sourceMark}
`;

// The same mark for a recommendation that arrived by email instead (the
// at-sign tile, drawn in EmailMark.tsx, which takes a mask id of its own
// per use).
export const EmailSource = styled(EmailMark)`
  ${sourceMark}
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
