import styled from "styled-components";
import { columnInset } from "../../../core/App/contentColumn";
import { BandSection, sectionOpening } from "../Section";
import BugSvg from "./bug.svg?react";

// The whole section is one block, and the first under the hero since
// 2026-11-27: on the page's own colour in both themes (white, the dark navy
// in the dark one), under the hero's band, so it changes with the theme like
// every section between the hero and the footer. "clip" cuts the
// bug at the band's edges without making the band a scroll container;
// "isolate" keeps the bug above the band's background and below its text.
export const Block = styled(BandSection)`
  /* Right under the hero's wave, with no gap between them. */
  margin-top: 0;
  position: relative;
  isolation: isolate;
  overflow: clip;
  /* Safari before 16 has no clip: its decorations widened the page and
     left empty space under the footer (issue #33). */
  @supports not (overflow: clip) {
    overflow: hidden;
  }
  color: ${({ theme }) => theme.colors.story.text};
`;

// A faint outline of a bug in the top-right corner of the content column,
// cut by the band's right edge up to the column's full width, a motif behind
// the story, not an illustration. Its top is level with the section's first
// line, the story's title: the band's padding and the section's opening,
// less the empty space above the drawing in the rotated SVG (22px, 13px on
// phones).
export const Bug = styled(BugSvg)`
  position: absolute;
  z-index: -1;
  top: ${({ theme }) =>
    theme.layout.section.desktop + sectionOpening.desktop - 22}px;
  right: calc(${columnInset} - 56px);
  width: 300px;
  height: 300px;
  color: ${({ theme }) => theme.colors.story.bug};
  transform: rotate(-25deg);
  pointer-events: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    top: ${({ theme }) =>
      theme.layout.section.desktop + sectionOpening.tablet - 22}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    top: ${({ theme }) =>
      theme.layout.section.mobile + sectionOpening.mobile - 13}px;
    right: calc(${columnInset} - 40px);
    width: 180px;
    height: 180px;
  }
`;

// My story opens the block: the title on the left, the story on the right.
export const Story = styled.article`
  /* The title's size on phones follows the column's width (cqi). */
  container-type: inline-size;
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  gap: 56px;
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }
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
    p {
      font-size: 16px;
      line-height: 1.6;
    }
  }
`;

// The method under the story: three stages side by side, split by thin
// lines, so each stands on its own, and joined by an arrow on each line
// pointing to the next stage (down when they stack), so they read as one
// process. No frame or panel (it looked like a table) and no numbers (the
// arrows give the order). Each stage: the title, one short line and a few
// ticked points. Up to tablets the stages stack, with the title and the line
// on the left and the points on the right; on phones each stage is one column.
export const Steps = styled.ol`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 56px 0 0;
  padding: 0;
  list-style: none;

  > li {
    position: relative;
    display: grid;
    grid-template-areas:
      "title"
      "summary"
      "points";
    align-content: start;
    padding: 0 32px;
  }

  > li:first-child {
    padding-left: 0;
  }

  > li:last-child {
    padding-right: 0;
  }

  > li + li {
    border-left: 1px solid ${({ theme }) => theme.colors.story.line};
  }

  /* The arrow to the next stage, on the divider, level with the title.
     Decorative: the list already gives the order. */
  > li + li::before {
    content: "→";
    content: "→" / "";
    position: absolute;
    top: -3px;
    left: -17px;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    /* A round blue button's look, as the reference page's icon buttons:
       white on the brand blue (4.53:1) in both themes. */
    background: ${({ theme }) => theme.colors.brand.photo};
    color: ${({ theme }) => theme.colors.brand.text};
    font-size: 16px;
    font-weight: 700;
    line-height: 1;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    > li {
      padding: 0 24px;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 40px;

    > li,
    > li:first-child,
    > li:last-child {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      grid-template-areas:
        "title points"
        "summary points";
      column-gap: 32px;
      padding: 0 0 32px;
    }

    > li:last-child {
      padding-bottom: 0;
    }

    > li:not(:first-child) {
      border-left: 0;
      border-top: 1px solid ${({ theme }) => theme.colors.story.line};
      /* Clear of the arrow on the divider. */
      padding-top: 40px;
    }

    > li + li::before {
      content: "↓";
      content: "↓" / "";
      top: -17px;
      left: 0;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 32px;

    > li,
    > li:first-child,
    > li:last-child {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: none;
      grid-template-areas:
        "title"
        "summary"
        "points";
      padding-bottom: 28px;
    }

    > li:last-child {
      padding-bottom: 0;
    }
  }
`;

export const StepTitle = styled.h3`
  grid-area: title;
  margin: 0;
  font-size: 22px;
  line-height: 1.33;
  color: ${({ theme }) => theme.colors.story.text};
  text-wrap: balance;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 18px;
  }
`;

export const StepSummary = styled.p`
  grid-area: summary;
  margin: 10px 0 0;
  font-size: 16px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.story.body};
  text-wrap: pretty;
`;

export const StepPoints = styled.ul`
  grid-area: points;
  display: grid;
  align-content: start;
  gap: 10px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  font-size: 16px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.story.body};

  li {
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr);
  }

  /* The tick on a small mint disc, the green of a passing test, which
     reads on white as a bare mint tick could not. */
  li::before {
    /* Decorative: the empty alt keeps screen readers from saying "tick". */
    content: "✓";
    content: "✓" / "";
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    margin-top: 2px;
    font-size: 12px;
    font-weight: 700;
    line-height: 1;
    color: ${({ theme }) => theme.colors.story.onTick};
    background: ${({ theme }) => theme.colors.story.tick};
    border-radius: 50%;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    margin-top: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 16px;
  }
`;
