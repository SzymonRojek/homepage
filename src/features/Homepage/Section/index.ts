import styled, { css } from "styled-components";

// The room above a section's first line, on top of the section's own
// spacing, so every section opens the same distance below the one before it
// (72px, 64px on tablets, 40px on phones), with more room above its first
// line than below its last. It is the section's own padding: its heading is
// off screen (see SectionLabel) and takes no room.
export const sectionOpening = { desktop: 32, tablet: 24, mobile: 16 } as const;

// Padding for the opening, not margin: a margin would collapse into the
// margin between two sections on the page colour.
export const Section = styled.section`
  margin-top: ${({ theme }) => theme.layout.section.desktop}px;
  padding-top: ${sectionOpening.desktop}px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-top: ${sectionOpening.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: ${({ theme }) => theme.layout.section.mobile}px;
    padding-top: ${sectionOpening.mobile}px;
  }
`;

const bands = {
  card: "cardBand",
  story: "storyBand",
  ai: "aiBand",
} as const;

// A section on a full-width band of its own colour, so each section reads as
// its own block instead of one long scroll. It breaks out of the content
// column, and its content keeps the page's edge. "card" is Experience,
// "story" is "How I test" (the page's own colour) and "ai" "How I use AI"
// (a pale Wasabi; a plum a step up from the page in the dark theme): see
// the band colours in theme.ts. A "quote" band carried References until
// 2026-12-13, when the nine took a page of their own and the user had the
// band off it (`quoteBand` went with it). Bands that follow one another
// meet edge to edge, with no page colour between them.
export const BandSection = styled(Section).attrs({
  className: "section-band",
})<{
  $band: keyof typeof bands;
}>`
  margin-inline: calc(50% - 50vw);
  padding: ${({ theme }) => theme.layout.section.desktop}px calc(50vw - 50%);
  padding-top: ${({ theme }) =>
    theme.layout.section.desktop + sectionOpening.desktop}px;
  background: ${({ theme, $band }) => theme.colors[bands[$band]]};

  .section-band + & {
    margin-top: 0;
  }

  /* A band's opening is its own padding, the space between two sections
     included, since bands meet edge to edge and carry no margin between
     them. So its heading, which a link scrolls to, has to clear all of it,
     not the 32px a section on the page colour opens with: with the
     header's height out of html's scroll-padding-top on 2026-12-16 the
     difference showed, and a linked band stood 40px above the window's top
     edge. The h2 is the section's name, off screen (SectionLabel, defined
     below, so it is reached by its element here). */
  h2 {
    scroll-margin-top: ${({ theme }) =>
      theme.layout.section.desktop + sectionOpening.desktop}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-top: ${({ theme }) =>
      theme.layout.section.desktop + sectionOpening.tablet}px;

    h2 {
      scroll-margin-top: ${({ theme }) =>
        theme.layout.section.desktop + sectionOpening.tablet}px;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-block: ${({ theme }) => theme.layout.section.mobile}px;
    padding-top: ${({ theme }) =>
      theme.layout.section.mobile + sectionOpening.mobile}px;

    h2 {
      scroll-margin-top: ${({ theme }) =>
        theme.layout.section.mobile + sectionOpening.mobile}px;
    }
  }
`;

// A section's heading: its name ("How I test"), for screen readers, search
// engines and the top bar's links, which scroll to it. It is not on screen:
// each section opens on its big line or its content, which says what the
// section is, so a small label over it only repeated that (the user,
// 2026-11-29; until then it stood there in monospace after the section's
// number, "01 / How I test"). Off screen, never display: none, so it still
// names the section. A link lands with the section's edge where it did when
// the label was in sight: the opening above the first line stays in view.
export const SectionLabel = styled.h2`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
  scroll-margin-top: ${sectionOpening.desktop}px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    scroll-margin-top: ${sectionOpening.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    scroll-margin-top: ${sectionOpening.mobile}px;
  }
`;

// One sentence large, like a headline in a magazine: a section's first line.
export const bigLine = css`
  margin: 0;
  font-family: ${({ theme }) => theme.fontDisplay};
  /* The reference page's h2: 48px semibold, 40px on tablets. On phones
     26px, so "Tested like production" (11.3 times the font size wide in
     Poppins Semibold), the line this was sized for, stayed on one line from
     360px with room to spare; "Tested on every push", its place since
     2026-12-11, is shorter. */
  font-size: 48px;
  font-weight: 600;
  line-height: 1.17;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.colors.textPrimary};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    font-size: 40px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 26px;
    line-height: 1.25;
  }
`;

// The key words of a big line in the brand blue (the soft blue in the dark
// theme), as the reference page colours words in its headings. No marker
// behind them in either theme now; a theme that sets one gets side padding
// for it. The words never split across two lines, so they land whole.
export const BigLineMark = styled.mark`
  white-space: nowrap;
  padding: 0
    ${({ theme }) =>
      theme.colors.quoteMark.background === "transparent" ? "0" : "0.12em"};
  color: ${({ theme }) => theme.colors.quoteMark.text};
  background: ${({ theme }) => theme.colors.quoteMark.background};
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
`;

// A section's one big line, which opens it. Balanced, so no line is left
// with one word.
export const BigLine = styled.p`
  ${bigLine}
  text-wrap: balance;
`;

// A part of a big line on a line of its own, where the break matters.
export const BigLineRow = styled.span`
  display: block;
`;

// One sentence under a section's big line.
export const SectionIntro = styled.p`
  max-width: 720px;
  margin: 20px 0 32px;
  font-size: 18px;
  line-height: 1.77;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin: 16px 0 24px;
    font-size: 16px;
    line-height: 1.6;
  }
`;

// Rounded card used by most sections.
export const Card = styled.div`
  padding: 28px;
  background: ${({ theme }) => theme.colors.boxBackground};
  border: 1px solid ${({ theme }) => theme.colors.headerLine};
  border-radius: ${({ theme }) => theme.borderRadius};
  box-shadow: ${({ theme }) => theme.boxShadow};
  transition: background 0.3s;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 20px;
  }
`;

// A small rounded tag for tech stacks and facts, as on the reference page:
// a soft fill, no border, 14px corners.
export const Chip = styled.li`
  padding: 2px 12px;
  font-size: 14px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.muted};
  background: ${({ theme }) => theme.colors.secondaryHover};
  border-radius: 14px;
`;

export const Chips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

// A filled circle drawn in a card's own background, for the decorative
// circles in the corners of the project cards and the reference cards: as
// part of the background it runs right to the card's rounded outer edge,
// where a pseudo-element was clipped inside a border and left a strip of
// the card's colour (2026-11-30). Its edge is softened by half a pixel.
export const cornerCircle = (
  colour: string,
  radius: number,
  x: string,
  y: string,
) =>
  `radial-gradient(circle ${radius}px at ${x} ${y}, ${colour} ${
    radius - 0.5
  }px, transparent ${radius}px)`;
