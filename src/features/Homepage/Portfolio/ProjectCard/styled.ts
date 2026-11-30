import styled, { css } from "styled-components";
import a from "color-alpha";
import { Button, SecondaryButtonLink } from "../../ButtonLink";
import GitHub from "../../Footer/SocialIcons/icons/github.svg?react";
import ChevronDown from "./chevron.svg?react";
import ArrowUpRight from "./external.svg?react";

interface Featured {
  $featured: boolean;
}

// The two cards are the reference page's two large coloured cards, the same
// in both themes: the featured one dark blue, with white text, mint buttons
// and a filled orange circle in its top-right corner; the other mint, the
// green of a passing test, with navy text and a dark-blue button. An open
// card's border turns to its accent: mint on the blue card, dark blue on
// the mint one.
export const Card = styled.li<{ $expanded: boolean } & Featured>`
  /* The buttons below lay out by the card's own width, not the screen's. */
  container-type: inline-size;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 40px;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.qa.onBlock};
  background: ${({ theme }) => theme.colors.qa.block};
  border: 2px solid
    ${({ theme, $expanded }) =>
      $expanded ? theme.colors.brand.background : theme.colors.qa.block};
  border-radius: ${({ theme }) => theme.borderRadius};
  transition: border-color 0.2s;

  /* The page's ring is the soft blue in the dark theme, which is lost on
     the mint. */
  *:focus-visible {
    outline-color: ${({ theme }) => theme.colors.qa.onBlock};
  }

  ${({ theme, $featured, $expanded }) =>
    $featured &&
    css`
      color: ${theme.colors.brand.text};
      background: ${theme.colors.brand.background};
      border-color: ${
        $expanded ? theme.colors.brand.accent : theme.colors.brand.background
      };

      &::after {
        content: "";
        position: absolute;
        top: -90px;
        right: -70px;
        width: 220px;
        height: 220px;
        background: ${theme.colors.brand.pop};
        border-radius: 50%;
        pointer-events: none;
      }

      /* Smaller on phones, clear of the project's name. */
      @media (max-width: ${theme.breakpoints.mobileMax}px) {
        &::after {
          top: -64px;
          right: -52px;
          width: 140px;
          height: 140px;
        }
      }

      /* Forced colours would paint it as a disc of the text colour. */
      @media (forced-colors: active) {
        &::after {
          display: none;
        }
      }

      /* The content above the circle. */
      & > * {
        position: relative;
        z-index: 1;
      }

      *:focus-visible {
        outline-color: ${theme.colors.brand.accent};
      }
    `}

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 24px;
  }
`;

// What kind of project it is, as a small rounded label, as the reference
// page labels its headings: a see-through white one on the blue card, a
// white one with navy words on the mint card.
export const Tag = styled.p<Featured>`
  align-self: flex-start;
  margin: 0 0 16px;
  padding: 0 12px;
  font-size: 14px;
  line-height: 1.75;
  color: ${({ theme, $featured }) =>
    $featured ? theme.colors.brand.text : theme.colors.qa.onBlock};
  background: ${({ theme, $featured }) =>
    $featured ? theme.colors.brand.control : theme.colors.brand.text};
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
    $featured ? theme.colors.brand.text : theme.colors.qa.onBlock};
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
    $featured ? theme.colors.brand.text : "inherit"};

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
    $featured ? theme.colors.brand.text : theme.colors.qa.onBlock};

  li::before {
    /* Decorative: the empty alt keeps screen readers from saying "tick". */
    content: "✓";
    content: "✓" / "";
    margin-right: 8px;
    font-weight: 700;
    color: ${({ theme, $featured }) =>
      $featured ? theme.colors.brand.accent : theme.colors.qa.onBlock};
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
    $featured ? theme.colors.brand.muted : theme.colors.qa.onBlock};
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

// The cards keep their colours in both themes, so their buttons do too. On
// the blue card the main button is mint with navy words and the links are
// outlined in white; on the mint card the main button is dark blue with
// white words and the links are white with a black edge.
export const ToggleButton = styled(Button)<Featured>`
  ${({ theme, $featured }) =>
    $featured
      ? css`
          color: ${theme.colors.brand.onAccent};
          background: ${theme.colors.brand.accent};

          &:hover {
            background: ${theme.colors.brand.accentHover};
          }
        `
      : css`
          color: ${theme.colors.brand.text};
          background: ${theme.colors.brand.background};

          &:hover {
            background: ${theme.colors.brand.dark};
          }
        `}
`;

export const SmallLink = styled(SecondaryButtonLink)<Featured>`
  ${({ theme, $featured }) =>
    $featured
      ? css`
          color: ${theme.colors.brand.text};
          background: transparent;
          border-color: ${theme.colors.brand.controlBorder};

          &:hover {
            background: ${theme.colors.brand.control};
            border-color: ${theme.colors.brand.text};
          }
        `
      : css`
          color: ${theme.colors.brand.onPop};
          background: ${theme.colors.brand.text};
          border-color: ${theme.colors.brand.onPop};

          &:hover {
            background: ${a(theme.colors.brand.text, 0.7)};
            border-color: ${theme.colors.brand.onPop};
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
