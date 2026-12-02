import styled, { css, type DefaultTheme } from "styled-components";
import { BandSection } from "../Section";
import ChevronDown from "../Recommendations/chevron.svg?react";

// The whole section is one block, and the first under the hero since
// 2026-11-27: on the page's own colour in both themes, under the hero's
// band, so it changes with the theme like every section between the hero and
// the footer. It has no decoration: a faint bug drawn in its top-right corner
// went on 2026-12-01, at the user's word (a bug reads as clicking through a
// UI, and the section is about data, SQL and automation).
export const Block = styled(BandSection)`
  /* Right under the hero's wave, with no gap between them. */
  margin-top: 0;
  color: ${({ theme }) => theme.colors.story.text};
`;

// My story opens the block as a lead-in of type alone, as the big lines
// open the other sections: the title, then the story under it, kept to short
// lines. No card, frame or rule (a callout card was tried for an hour on
// 2026-11-30 and dropped). Its width is the container for the title's size
// on phones (cqi).
export const Story = styled.article`
  container-type: inline-size;
`;

// The story's title is the section's title on screen.
export const StoryTitle = styled.h3`
  margin: 0;
  font-size: 48px;
  font-weight: 600;
  line-height: 1.17;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.colors.story.text};
  text-wrap: balance;

  /* As "worked with" in References: the brand blue, the soft blue in the
     dark theme, with no marker behind the word. */
  em {
    padding: 0
      ${({ theme }) =>
        theme.colors.quoteMark.background === "transparent" ? "0" : "0.1em"};
    font-style: normal;
    color: ${({ theme }) => theme.colors.quoteMark.text};
    background: ${({ theme }) => theme.colors.quoteMark.background};
    border-radius: ${({ theme }) => theme.borderRadiusSmall};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    font-size: 40px;
  }

  /* On phones always one line, with about 3% to spare: it is 12.82em wide
     in Poppins Semibold (from the font's advance widths, 2026-11-29), so
     at most a 13.2th of the column, and 32px from about 455px up. A
     fixed 32px fitted at 412px by 1px: on Linux, as in PageSpeed, the real
     font then broke it onto two lines after the fallback had set one, and
     the page moved (2026-10-18). The window's width first, for Safari
     before 16 (no container queries); the gutters are 16px a side. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: min(32px, calc((100vw - 32px) / 13.2));
    font-size: min(32px, calc(100cqi / 13.2));
  }
`;

export const StoryText = styled.div`
  max-width: 60ch;
  margin-top: 20px;

  p {
    margin: 0 0 14px;
    font-size: 18px;
    line-height: 1.77;
    color: ${({ theme }) => theme.colors.story.body};
  }

  p:last-child {
    margin-bottom: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 16px;

    p {
      font-size: 16px;
      line-height: 1.6;
    }
  }
`;

// The method under the story: a pipeline of four stages, "00" to "03",
// joined by the track, as an accordion (the user's brief, 2026-12-01). Each
// stage holds its heading, with its button, and its details. From 992px the
// buttons stand in a row and the details of all four share one cell under
// it; below that each stage is one card in a column, and its details open
// inside it.
const stageGap = 32;
// A stage's face: lit at the top, a step darker at its foot. Drawn across
// the whole border box: from the padding box (the default) the gradient
// repeated into the clear 2px edge, and its white top showed again as a
// bright line along each card's foot (the user, 2026-12-01).
const stageFace = css`
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.story.card},
    ${({ theme }) => theme.colors.story.cardShade}
  );
  background-origin: border-box;
`;
const inARow = (theme: DefaultTheme) =>
  `(min-width: ${theme.breakpoints.tabletVerticalMax + 1}px)`;
const inAColumn = (theme: DefaultTheme) =>
  `(max-width: ${theme.breakpoints.tabletVerticalMax}px)`;

export const Pipeline = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${stageGap}px;
  margin-top: 56px;

  @media ${({ theme }) => inAColumn(theme)} {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    margin-top: 40px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 32px;
  }
`;

// A stage: in a row it steps aside (display: contents, safe on a plain div
// with no role), so its heading and its details lay out in the pipeline's
// grid; in a column it is the card, raised off the page by its shadow alone
// (no outline, the user, 2026-12-01), with the details opening inside it.
// The open card takes the accent's 2px edge, drawn as a shadow, so it
// moves nothing.
export const Stage = styled.div`
  display: contents;

  @media ${({ theme }) => inAColumn(theme)} {
    display: block;
    position: relative;
    ${stageFace}
    border-radius: ${({ theme }) => theme.borderRadius};
    box-shadow: ${({ theme }) => theme.colors.story.raise};
    transition: box-shadow 0.2s;

    &[data-open="true"] {
      box-shadow:
        0 0 0 2px ${({ theme }) => theme.colors.story.accent},
        ${({ theme }) => theme.colors.story.raiseHigh};
    }

    @media (hover: hover) {
      &:hover:not([data-open="true"]) {
        box-shadow: ${({ theme }) => theme.colors.story.raiseHigh};
      }
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }
`;

// The stage's heading, holding its button. The arrows that stood between
// the stages (→ in a row, ↓ in a column) gave way on 2026-12-02 to the
// track, whose line says the same.
export const StageHeading = styled.h3`
  grid-row: 1;
  display: flex;
  margin: 0;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;

  @media ${({ theme }) => inAColumn(theme)} {
    grid-row: auto;
  }
`;

// What an open stage's button shows: "Viewing details", its chevron
// turned up (a second tap closes it in a column; in a row the chevron goes,
// as the open stage stays open).
const openWords = css`
  [data-state="open"] {
    display: inline;
  }

  [data-state="closed"] {
    display: none;
  }

  svg {
    transform: rotate(180deg);
  }

  @media ${({ theme }) => inARow(theme)} {
    svg {
      display: none;
    }
  }
`;

// In a row, the button is the card: an open one raised a little higher,
// 2px up, with the accent's 2px edge.
const openCard = css`
  border-color: ${({ theme }) => theme.colors.story.accent};
  box-shadow: ${({ theme }) => theme.colors.story.raiseHigh};
  transform: translateY(-2px);
`;

export const StageButton = styled.button`
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  font: inherit;
  text-align: left;
  color: ${({ theme }) => theme.colors.story.text};
  background: transparent;
  border: 0;
  cursor: pointer;

  [data-state="open"] {
    display: none;
  }

  &[data-open="true"] {
    ${openWords}
  }

  /* In a row: a soft relief, each stage a card lifted a little off the
     page by its shadow alone, with no outline (the user, 2026-12-01). The
     2px edge is there on every stage, clear until a stage opens, so
     opening one moves nothing. */
  @media ${({ theme }) => inARow(theme)} {
    padding: 20px;
    ${stageFace}
    border: 2px solid transparent;
    border-radius: ${({ theme }) => theme.borderRadius};
    box-shadow: ${({ theme }) => theme.colors.story.raise};
    transition:
      border-color 0.2s,
      box-shadow 0.2s,
      transform 0.2s;

    /* Under the pointer a closed stage rises to meet it. */
    @media (hover: hover) {
      &:hover {
        box-shadow: ${({ theme }) => theme.colors.story.raiseHigh};
        transform: translateY(-2px);
      }
    }

    &:active {
      transform: none;
    }

    &[data-open="true"] {
      ${openCard}
      cursor: default;
    }

    /* Before the browser has said how wide it is (the build's copy), the
       first stage looks open. */
    [data-settled="false"] &[data-first="true"] {
      ${openCard}
      ${openWords}
    }

    /* With reduced motion it changes at once and never moves: the shadow
       alone marks the lift. */
    @media (prefers-reduced-motion: reduce) {
      transition: none;

      &,
      &:hover,
      &[data-open="true"],
      [data-settled="false"] &[data-first="true"] {
        transform: none;
      }
    }
  }

  /* In a column, the stage around it is the card. */
  @media ${({ theme }) => inAColumn(theme)} {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas:
      "number phase"
      "number title"
      "number motto"
      "number state";
    column-gap: 20px;
    justify-items: start;
    padding: 20px;
    border-radius: ${({ theme }) => theme.borderRadius};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 16px;
  }
`;

// The track (since 2026-12-02, the user's pick from a mock-up of
// proposals, "proposal 2"): a line with a point for each stage and a dot
// that travels along it as the page scrolls (useStageTrack). In a row it
// runs over the cards, in the room above them, from the first card's middle
// to the last one's; in a column it runs down the left margin, the points
// beside each card's middle. The dot and the line's filled part follow
// --track-p, through transforms alone, so nothing around them moves; each
// point lights as the dot reaches it (data-lit). Without it (the build's
// copy, reduced motion) the track is full and every point lit.
const trackColours = css`
  --line: ${({ theme }) => theme.colors.story.line};
  --lit: ${({ theme }) => theme.colors.story.accent};
  --ground: ${({ theme }) => theme.colors.storyBand};
`;

const point = css`
  width: 10px;
  height: 10px;
  background: var(--lit);
  border: 2px solid var(--lit);
  border-radius: 50%;
  transition:
    background-color 0.2s,
    border-color 0.2s;

  &[data-lit="false"] {
    background: var(--ground);
    border-color: var(--line);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const dot = css`
  position: absolute;
  background: var(--lit);
  border: 3px solid var(--ground);
  border-radius: 50%;
`;

export const Track = styled.div`
  ${trackColours}
  position: absolute;
  top: -32px;
  left: calc((100% - ${3 * stageGap}px) / 8);
  right: calc((100% - ${3 * stageGap}px) / 8);
  height: 12px;
  pointer-events: none;

  @media ${({ theme }) => inAColumn(theme)} {
    display: none;
  }

  @media (forced-colors: active) {
    display: none;
  }
`;

export const TrackLine = styled.span`
  position: absolute;
  top: 5px;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--line);
  border-radius: 1px;
`;

export const TrackFill = styled(TrackLine)`
  background: var(--lit);
  transform: scaleX(var(--track-p, 1));
  transform-origin: left;
`;

export const TrackPoint = styled.span`
  ${point}
  position: absolute;
  top: 1px;
  margin-left: -5px;
`;

// At the line's end until the script places it (--dot-from, --dot-x), in
// pixels: Safari before 16 has no container units to give it a share.
export const TrackDot = styled.span`
  ${dot}
  top: -3px;
  left: calc(var(--dot-from, 100%) - 9px);
  width: 18px;
  height: 18px;
  transform: translateX(var(--dot-x, 0px));
`;

// The column's line, down the left margin: 16px on phones, 32px on
// tablets, so it runs in the middle of it.
const railX = css`
  left: -17px;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    left: -9px;
  }
`;

export const Rail = styled.span`
  ${trackColours}
  display: none;

  @media ${({ theme }) => inAColumn(theme)} {
    ${railX}
    display: block;
    position: absolute;
    top: var(--rail-top, 72px);
    width: 2px;
    height: var(--rail-length, calc(100% - 144px));
    background: var(--line);
    border-radius: 1px;
    pointer-events: none;

    /* Its filled part, down to the dot. */
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      background: var(--lit);
      transform: scaleY(var(--track-p, 1));
      transform-origin: top;
    }
  }

  @media (forced-colors: active) {
    display: none;
  }
`;

// At the line's end until the script places it (--dot-from, --dot-y).
export const RailDot = styled.span`
  ${dot}
  top: calc(var(--dot-from, 100%) - 7px);
  left: -6px;
  width: 14px;
  height: 14px;
  border-width: 2px;
  transform: translateY(var(--dot-y, 0px));
`;

// A stage's point on the column's line, beside the card's middle.
export const RailPoint = styled.span`
  ${trackColours}
  display: none;

  @media ${({ theme }) => inAColumn(theme)} {
    ${point}
    display: block;
    position: absolute;
    top: 50%;
    left: -21px;
    margin-top: -5px;

    @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
      left: -13px;
    }
  }

  @media (forced-colors: active) {
    display: none;
  }
`;

// The stage's small drawing at the card's top-right (since 2026-12-02,
// "proposal 5"), drawn from a table's own parts: in the stage's muted
// colour, one stroke in the accent.
export const StageIcon = styled.span`
  position: absolute;
  top: 18px;
  right: 18px;
  width: 34px;
  height: 34px;
  color: ${({ theme }) => theme.colors.story.muted};

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .accent {
    stroke: ${({ theme }) => theme.colors.story.accent};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    top: 14px;
    right: 14px;
    width: 28px;
    height: 28px;
  }
`;

export const StageNumber = styled.span`
  grid-area: number;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.story.accent};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 24px;
  }
`;

export const StagePhase = styled.span`
  grid-area: phase;
  margin-top: 8px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.story.muted};

  @media ${({ theme }) => inAColumn(theme)} {
    margin-top: 0;
  }
`;

export const StageTitle = styled.span`
  grid-area: title;
  margin-top: 4px;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: 20px;
  font-weight: 600;
  line-height: 1.3;
  text-wrap: balance;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 18px;
  }
`;

export const StageMotto = styled.span`
  grid-area: motto;
  margin-top: 6px;
  font-size: 15px;
  font-style: italic;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.story.accent};
  text-wrap: pretty;
`;

// "Viewing details" on the open stage, "See details" with a chevron
// pointing down on the others, at the foot, so the row's feet stand level;
// which one shows is the button's to say (see openWords).
export const StageState = styled.span`
  grid-area: state;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.story.muted};

  [data-state="open"] {
    color: ${({ theme }) => theme.colors.story.accent};
  }

  @media ${({ theme }) => inAColumn(theme)} {
    padding-top: 10px;
  }
`;

// The chevron after "See details": the details open below.
export const StageChevron = styled(ChevronDown)`
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  transition: transform 0.2s;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// A stage's details: its checks on the left (two thirds), what it catches
// and its tools on the right. In a row, all four share the cell under the
// buttons, a card of their own, the closed ones hidden but still taking
// their room, so the cell is as tall as the longest and nothing below
// moves. In a column, they open inside their stage's card, on a band's tone
// below the button (the user, 2026-12-01: no second box), and the closed
// ones take no room.
export const Panel = styled.div`
  grid-row: 2;
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 40px;
  align-items: start;
  padding: 32px;
  /* A card like the stages over it, raised by its shadow with no outline. */
  background: ${({ theme }) => theme.colors.story.card};
  border-radius: ${({ theme }) => theme.borderRadius};
  box-shadow: ${({ theme }) => theme.colors.story.raise};

  &[data-open="false"] {
    visibility: hidden;
  }

  /* The build's copy, in a row: the first stage's details. */
  @media ${({ theme }) => inARow(theme)} {
    [data-settled="false"] &[data-first="true"] {
      visibility: visible;
    }
  }

  @media ${({ theme }) => inAColumn(theme)} {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    padding: 20px;
    background: ${({ theme }) => theme.colors.story.note};
    /* Inside the card: its bottom corners, and no shadow of its own. */
    border-radius: 0 0 ${({ theme }) => theme.borderRadius}
      ${({ theme }) => theme.borderRadius};
    box-shadow: none;

    &[data-open="false"] {
      display: none;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 16px;
  }
`;

// The checks as plain lines parted by hairlines, with no mark in front
// (twelve ticks on discs read as decoration until 2026-12-01).
export const Checks = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 16px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.story.body};

  li {
    padding: 12px 0;
  }

  li:first-child {
    padding-top: 0;
  }

  li:last-child {
    padding-bottom: 0;
  }

  li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.story.line};
  }
`;

export const Aside = styled.div`
  display: grid;
  gap: 20px;
`;

// In a column the details already sit on the band's tone, so the note and
// the tools take the card's colour there instead.
export const Note = styled.div`
  padding: 20px;
  background: ${({ theme }) => theme.colors.story.note};
  border-radius: ${({ theme }) => theme.borderRadiusSmall};

  @media ${({ theme }) => inAColumn(theme)} {
    padding: 16px;
    background: ${({ theme }) => theme.colors.story.card};
  }

  p {
    margin: 0;
    font-size: 16px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.story.body};
  }
`;

export const NoteLabel = styled.strong`
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.story.accent};
`;

// The stage's tools as small labels in the system's monospace face.
export const Tools = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: 2px 10px;
    font-family: ${({ theme }) => theme.fontMono};
    font-size: 13px;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.muted};
    background: ${({ theme }) => theme.colors.secondaryHover};
    border-radius: ${({ theme }) => theme.borderRadiusSmall};

    @media ${({ theme }) => inAColumn(theme)} {
      background: ${({ theme }) => theme.colors.story.card};
    }
  }
`;
