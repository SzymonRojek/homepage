import styled, { css } from "styled-components";
import a from "color-alpha";
import { Button, SecondaryButtonLink } from "../../ButtonLink";
import { cornerCircle } from "../../Section";
import GitHub from "../../Footer/SocialIcons/icons/github.svg?react";
import ChevronDown from "./chevron.svg?react";
import ArrowUpRight from "./external.svg?react";

interface Featured {
  $featured: boolean;
}

// The two cards are the reference page's two large coloured cards: the
// featured one on its own colours (colors.featured: the bands' light plum
// with Plum Noir words and olive buttons in the light theme since
// 2026-12-08, Plum Noir with white and Wasabi until then; the card colour
// with white and Wasabi in the dark theme), with a half circle of its
// accent in its top-right corner; the other the testing block (the olive,
// Wasabi in the dark theme), with a half circle of the other shade in its
// bottom-right corner (both 2026-11-30). An open card's border turns to its
// accent: the featured card's own, Plum Noir on the other.
//
// Each circle is part of the card's background, not a layer of its own,
// so it runs right to the card's rounded outer edge: as a pseudo-element it
// was clipped inside the 2px border, and a strip of the card's colour showed
// between the circle and the edge (the user saw it on 2026-11-30). For the
// same reason a closed card's border is transparent: its background shows
// through it, circle included (cornerCircle, in Section).

export const Card = styled.li<{ $expanded: boolean } & Featured>`
  /* The buttons below lay out by the card's own width, not the screen's. */
  container-type: inline-size;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 40px;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.qa.onBlock};
  background-color: ${({ theme }) => theme.colors.qa.block};
  background-image: ${({ theme }) =>
    cornerCircle(
      theme.colors.qa.mark,
      90,
      "calc(100% - 40px)",
      "calc(100% - 20px)",
    )};
  background-origin: border-box;
  background-repeat: no-repeat;
  border: 2px solid
    ${({ theme, $expanded }) =>
      $expanded ? theme.colors.brand.background : "transparent"};
  border-radius: ${({ theme }) => theme.borderRadius};
  transition: border-color 0.2s;

  /* Smaller on phones, clear of the buttons. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    background-image: ${({ theme }) =>
      cornerCircle(
        theme.colors.qa.mark,
        60,
        "calc(100% - 18px)",
        "calc(100% - 6px)",
      )};
  }

  /* Forced colours would paint the circles as discs of the text colour. */
  @media (forced-colors: active) {
    background-image: none;
  }

  /* The page's focus ring is lost on the testing block. */
  *:focus-visible {
    outline-color: ${({ theme }) => theme.colors.qa.onBlock};
  }

  ${({ theme, $featured, $expanded }) =>
    $featured &&
    css`
      color: ${theme.colors.featured.text};
      background-color: ${theme.colors.featured.background};
      background-image: ${cornerCircle(
        theme.colors.featured.accent,
        110,
        "calc(100% - 40px)",
        "20px",
      )};
      border-color: ${$expanded ? theme.colors.featured.accent : "transparent"};

      /* Smaller on phones, clear of the project's name. */
      @media (max-width: ${theme.breakpoints.mobileMax}px) {
        background-image: ${cornerCircle(
          theme.colors.featured.accent,
          70,
          "calc(100% - 18px)",
          "6px",
        )};
      }

      @media (forced-colors: active) {
        background-image: none;
      }

      *:focus-visible {
        outline-color: ${theme.colors.featured.accent};
      }
    `}

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 24px;
  }
`;

// What kind of project it is, as a small rounded label, as the reference
// page labels its headings: the featured card's own label (white with
// Plum Noir words in the light theme, a see-through white in the dark one),
// a white one with Plum Noir words on the testing card.
export const Tag = styled.p<Featured>`
  align-self: flex-start;
  margin: 0 0 16px;
  padding: 0 12px;
  font-size: 14px;
  line-height: 1.75;
  color: ${({ theme, $featured }) =>
    $featured ? theme.colors.featured.onLabel : theme.colors.brand.onLight};
  background: ${({ theme, $featured }) =>
    $featured ? theme.colors.featured.label : theme.colors.brand.text};
  border-radius: 12px;
`;

// The project's name, or the card's own sentence: 32px on the blue card,
// 28px on the mint one, whose title is a whole sentence.
export const Name = styled.h3<Featured>`
  margin: 0;
  font-size: ${({ $featured }) => ($featured ? "32px" : "28px")};
  font-weight: 600;
  line-height: 1.25;
  color: ${({ theme, $featured }) =>
    $featured ? theme.colors.featured.text : theme.colors.qa.onBlock};
  text-wrap: balance;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 24px;
  }
`;

export const Teaser = styled.p<Featured>`
  max-width: 34em;
  margin: 14px 0 0;
  font-size: ${({ $featured }) => ($featured ? "18px" : "16px")};
  line-height: 1.6;
  color: ${({ theme, $featured }) =>
    $featured ? theme.colors.featured.text : "inherit"};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 16px;
  }
`;

// The facts as a short list with ticks: in a row on the blue card, one under
// another on the mint one.
export const Facts = styled.ul<Featured>`
  display: flex;
  flex-direction: ${({ $featured }) => ($featured ? "row" : "column")};
  flex-wrap: wrap;
  gap: ${({ $featured }) => ($featured ? "8px 24px" : "8px")};
  margin: 22px 0 0;
  padding: 0;
  list-style: none;
  font-size: 16px;
  color: ${({ theme, $featured }) =>
    $featured ? theme.colors.featured.text : theme.colors.qa.onBlock};

  li::before {
    /* Decorative: the empty alt keeps screen readers from saying "tick". */
    content: "✓";
    content: "✓" / "";
    margin-right: 8px;
    font-weight: 700;
    color: ${({ theme, $featured }) =>
      $featured ? theme.colors.featured.accent : theme.colors.qa.onBlock};
  }
`;

// The buttons keep their own width, never stretched, in one row while they
// fit. With three of them, a narrow card gives the case study the first row
// and puts the demo and the code side by side under it, all to the left; two
// stay side by side until the card has no room left for both.
// Above the buttons, not below them: Actions keeps "margin-top: auto" so
// both cards end their buttons level, and anything after it would break that.
export const DemoNote = styled.p<Featured>`
  margin: 0;
  padding-top: 18px;
  font-size: 15px;
  line-height: 1.6;
  color: ${({ theme, $featured }) =>
    $featured ? theme.colors.featured.muted : theme.colors.qa.onBlock};
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  /* At the bottom of the card, so both cards end their buttons level. */
  margin-top: auto;
  padding-top: 28px;

  @container (max-width: 379px) {
    &:has(> :nth-child(3)) {
      display: grid;
      grid-template-columns: auto auto;
      justify-content: start;

      & > :first-child {
        grid-column: 1 / -1;
        justify-self: start;
      }
    }
  }
`;

// Each card's buttons take its own colours. On the featured card the main
// button is its accent and the links are outlined in its text colour; on
// the testing card the main button is Plum Noir with white words and the
// link is white with a Plum Noir edge.
export const ToggleButton = styled(Button)<Featured>`
  transition:
    background-color 0.2s ease-in,
    color 0.2s ease-in;

  ${({ theme, $featured }) =>
    $featured
      ? css`
          color: ${theme.colors.featured.onAccent};
          background: ${theme.colors.featured.accent};

          &:hover {
            color: ${theme.colors.featured.onHover};
            background: ${theme.colors.featured.hover};
          }
        `
      : css`
          color: ${theme.colors.brand.text};
          background: ${theme.colors.brand.background};

          &:hover {
            color: ${theme.colors.brand.onLight};
            background: ${theme.colors.brand.text};
          }
        `}

  /* Under the pointer each turns a clear step away (the user, 2026-11-30:
     until then the plum button kept its colour in the light theme and
     Wasabi only lightened a shade): the testing card's white with Plum Noir
     words (18.2:1); the featured card's Plum Noir with white words in the
     light theme, white with Plum Noir words in the dark one. */

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const SmallLink = styled(SecondaryButtonLink)<Featured>`
  ${({ theme, $featured }) =>
    $featured
      ? css`
          color: ${theme.colors.featured.text};
          background: transparent;
          border-color: ${theme.colors.featured.linkBorder};

          &:hover {
            background: ${theme.colors.featured.linkHover};
            border-color: ${theme.colors.featured.linkHoverBorder};
          }
        `
      : css`
          color: ${theme.colors.brand.onLight};
          background: ${theme.colors.brand.text};
          border-color: ${theme.colors.brand.onLight};

          &:hover {
            background: ${a(theme.colors.brand.text, 0.7)};
            border-color: ${theme.colors.brand.onLight};
          }
        `}
`;

// Points down while the case study is closed, up once it is open.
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

// On hover the arrow nudges the way it points, and the GitHub mark lifts.
const iconMotion = `
  transition: transform 0.2s;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const ExternalIcon = styled(ArrowUpRight)`
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  ${iconMotion}

  ${SmallLink}:hover & {
    transform: translate(2px, -2px);
  }
`;

export const GitHubIcon = styled(GitHub)`
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  ${iconMotion}

  ${SmallLink}:hover & {
    transform: translateY(-2px);
  }
`;
