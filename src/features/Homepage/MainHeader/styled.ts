import styled from "styled-components";
import { contentColumn } from "../../../core/App/contentColumn";
import { heroGrid } from "./grid";
import { decoding } from "../../../common/decoding";
import { headlineSize, headlineWidth, inWindowWidth, photoRoom } from "./sizes";

// A region named by the headline, first in <main>: the hero is the start of
// the page's content, so the skip link lands on it, and the top bar is the
// page's banner (until 2026-12-11 the hero was, and the bar in no landmark).
export const Wrapper = styled.section``;

// Full width: lavender in the light theme, one step up from the page in the
// dark one, so the hero is the first of the page's bands.
export const Band = styled.div`
  position: relative;
  /* Clips the circles behind the photo without becoming a scroll container
     (see the footer). */
  overflow: clip;
  /* Safari before 16 has no clip: its decorations widened the page and
     left empty space under the footer (issue #33). */
  @supports not (overflow: clip) {
    overflow: hidden;
  }
  /* The headline and the photo size themselves from the band's width
     (cqi), so they shrink together and smoothly as the window narrows. */
  container-type: inline-size;
  /* It starts under the header (the bar's negative margin pulls it up), so
     its colour shows through the header at the top of the page; the padding
     keeps the content below it. */
  padding: ${({ theme }) => 40 + theme.layout.topBar.desktop}px 0 0;
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme.colors.heroBand};
  /* The grid, laid from the band's bottom edge, so it runs on into the
     wave under it (grid.ts). */
  ${heroGrid("bottom")}

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding: ${({ theme }) => 40 + theme.layout.topBar.mobile}px 0 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: ${({ theme }) => 28 + theme.layout.topBar.mobile}px 0 0;
  }
`;

// Text left; the photo's panel right, both centred on one line, with the
// same space under them. The text column is never narrower than the
// headline on one line; the photo's column is as wide as its panel
// (sizes.ts), or the room that is left, and the text takes the rest.
export const BandInner = styled.div`
  ${contentColumn}
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns:
    minmax(calc(${inWindowWidth(headlineWidth)} + 8px), 1fr)
    minmax(0, ${inWindowWidth(photoRoom)});
  grid-template-columns:
    minmax(calc(${headlineWidth} + 8px), 1fr)
    minmax(0, ${photoRoom});
  gap: 48px;
  align-items: center;
  padding-bottom: 56px;

  /* The gap narrows where the photo's column still has all the room it
     asks for (from about 1015px up): narrowing it at 991px, where the
     column is already squeezed, made the photo grow by 8px as the window
     shrank by one. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    gap: 32px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-bottom: 40px;
  }

  /* On phones the headline and the bio run full width, and the photo
     stands beside the location line, its top level with it. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 16px;
    row-gap: 0;
    align-items: start;
    padding-bottom: 0;
  }
`;

// On phones too the text starts on the page's left edge, like every section
// below, and the photo under it ends on the right edge, as on a desktop.
export const Details = styled.div`
  min-width: 0;

  /* On phones its lines become the hero grid's own rows (see BandInner),
     all full width but the last, the location line, which shares a row
     with the photo. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    display: contents;

    & > * {
      grid-column: 1 / -1;
    }

    & > p:last-child {
      grid-column: 1;
      align-self: start;
    }
  }
`;

// The small line over the headline, "Test Engineer · Data QA", in small
// spaced capitals in the testing colour, the accent (5.3:1 on the light
// band, 12.5:1 on the dark one). Capitals by CSS, so screen readers read
// the words.
export const Eyebrow = styled.p`
  /* It decodes into place as the page opens (useDecode, since
     2026-12-02). */
  --ink: ${({ theme }) => theme.colors.qa.accent};
  ${decoding}
  margin: 0 0 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.12em;
  text-transform: uppercase;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-bottom: 12px;
    font-size: 13px;
  }
`;

// The start of the h1, for screen readers and search engines only: sighted
// visitors see the name in the navigation right above, and no title.
export const NameAndTitle = styled.span`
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

// The tagline as the headline and the h1 of the page, on one line. Its size
// follows the band's width (sizes.ts), so it only ever shrinks as the
// window narrows, with no jump where the layout changes: 64px, the
// reference page's h1, from about 1256px, 42px at 768px beside the photo,
// 29px at 360px. Only below 360px, at the smallest size, does it break,
// into balanced lines. Change its sizes with the tagline, in sizes.ts.
export const Headline = styled.h1`
  margin: 0;
  text-wrap: balance;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: ${inWindowWidth(headlineSize)};
  font-size: ${headlineSize};
  font-weight: 600;
  line-height: 1.25;
`;

// The highlighted words on a tilted block of mint, the green of a passing
// test, with navy letters, like a sticker. They stay on one line.
export const Highlight = styled.span`
  display: inline-block;
  padding: 0 0.22em;
  color: ${({ theme }) => theme.colors.brand.onHighlight};
  background: ${({ theme }) => theme.colors.brand.highlight};
  border-radius: 0.14em;
  transform: rotate(-2deg);
  white-space: nowrap;
`;

// Under the bio, and quieter than it: where I am and that I would move.
export const Location = styled.p`
  margin: 24px 0 0;
  font-size: 16px;
  line-height: 1.75;
  color: ${({ theme }) => theme.colors.muted};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    /* Level with the photo beside it. */
    margin-top: 28px;
    padding-bottom: ${({ theme }) => theme.layout.section.mobile}px;
    font-size: 14px;
    line-height: 1.6;
  }
`;

// The dot between the two facts of the location line: on phones and
// tablets it gives way to a line break, so "Open to relocation" starts its
// own line on the left (the user, 2026-12-01).
export const LocationBreak = styled.span`
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
    height: 0;
    overflow: hidden;
  }
`;

// The bio, as the reference page sets its intro paragraphs: 24px, 20px on
// tablets and 18px on phones. About 34 letters' width a line at the most.
export const Summary = styled.p`
  max-width: 34em;
  margin: 28px 0 0;
  font-size: 24px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.site.text};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    font-size: 20px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 20px;
    font-size: 18px;
  }
`;
