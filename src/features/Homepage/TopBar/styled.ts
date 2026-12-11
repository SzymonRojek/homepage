import styled, { css } from "styled-components";
import a from "color-alpha";
import { ButtonLink, popButton } from "../ButtonLink";
import { contentColumn } from "../../../core/App/contentColumn";
import type { BarState } from "./useBarState";
import WordmarkSvg from "./wordmark.svg?react";

// The bar's fill once it is raised: the theme's bar colour (the lightest
// tint in the light theme, the card colour in the dark one), a little
// see-through, with the page blurred under it and a soft blue shadow, so it
// reads as a layer over whatever passes beneath.
const raised = css`
  background: ${({ theme }) => a(theme.colors.topBar, 0.94)};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: ${({ theme }) => theme.colors.brand.barShadow};
`;

// The header, after the reference page's (findfusion.org.uk): a strip
// across the whole window, stuck to its top. At the top of the page it
// shows nothing of itself over the hero, only its contents. Scrolling down
// slides it out of sight, all of it; scrolling back up brings it back with
// the same contents on a filled strip (useBarState), and so does a key that
// moves focus into it. The hero starts under it: its negative margin is its
// own height. Up to tablets it is one row, bare at the top of the page too
// and solid once filled. Bare, only its contents take clicks on wide
// screens; filled, the whole strip does.
// The page's banner landmark: the wordmark, the section links and the call
// to action, which a screen reader finds as the site's header.
export const Bar = styled.header<{
  $state: BarState;
  $smooth: boolean;
  $filled: boolean;
}>`
  position: sticky;
  top: 0;
  z-index: 10;
  height: ${({ theme }) => theme.layout.topBar.desktop}px;
  margin-bottom: -${({ theme }) => theme.layout.topBar.desktop}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  background: transparent;
  pointer-events: ${({ $filled }) => ($filled ? "auto" : "none")};
  /* Its whole height and the reach of its shadow, so nothing of it is left
     in the window. */
  transform: ${({ $state }) =>
    $state === "hidden" ? "translateY(calc(-100% - 32px))" : "none"};
  /* It fills smoothly while it is over the hero ($smooth), and at once
     after a jump, which lands further down the page. Back to bare it always
     fades, over the hero. */
  transition: ${({ $state, $smooth }) =>
    $state === "top" || $smooth
      ? "transform 0.3s ease, background-color 0.25s, box-shadow 0.25s"
      : "transform 0.3s ease"};

  ${({ $filled }) => $filled && raised}

  /* Hidden from the first paint while a reload goes back to its place
     (useBarState), before React has drawn the hidden state. */
  html[data-restoring-scroll] & {
    transform: translateY(calc(-100% - 32px));
    transition: none;
  }

  &:focus-within {
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  /* One row. Like the wide strip it shows nothing of itself at the very
     top of the page, so the hero's grid runs on behind the wordmark and the
     menu button (the user, 2026-12-02; it was filled from the start until
     then, as the reference's phone header is), and the hero's text starts
     clear of it there. Filled, everywhere else, it is solid, as it was. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    height: ${({ theme }) => theme.layout.topBar.mobile}px;
    margin-bottom: -${({ theme }) => theme.layout.topBar.mobile}px;
    ${({ $filled, theme }) => $filled && `background: ${theme.colors.topBar};`}
    pointer-events: auto;
  }
`;

// The bar's contents, on the page's content column: the wordmark on the
// left; on the right, on wide screens, "Let’s talk" over the section links, as
// the reference page sets its button over its menu.
export const Inner = styled.div`
  ${contentColumn}
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 100%;
`;

// My name as the wordmark, which goes back to the top. Its colour is the
// heading colour, which the drawing's second part takes (currentColor). The
// browser icon keeps "SR".
export const Brand = styled.a`
  display: inline-flex;
  align-items: center;
  min-width: 0;
  /* The bare strip lets clicks through to the hero; its contents take
     them. */
  pointer-events: auto;
  color: ${({ theme }) => theme.colors.textPrimary};
  text-decoration: none;
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
`;

// The wordmark, after the reference page's logo, where one stem is a letter
// of both lines: "Szymon" over "Rojek", and the long stroke of the y runs
// down, turns on the R's top-left corner and falls on as the R's stem. A
// drawing, not text: the letters are Poppins Bold's own outlines (wordmark.svg,
// 1000 units to the em), so it needs no font and never moves when one
// arrives. Two colours (the user, 2026-11-30): "Szymon" in the brand blue,
// but for that stroke, which is the heading colour with "Rojek", so the
// surname starts inside the first name. Sized as the 40px text it replaced
// (24px up to tablets): 1898 units tall, the j's tail included. The width
// follows from the file's own width and height.
export const Wordmark = styled(WordmarkSvg)`
  display: block;
  flex: none;
  width: auto;
  height: 76px;

  .first-name {
    fill: ${({ theme }) => theme.colors.quoteMark.text};
  }

  /* Forced colours leave a fill as the author wrote it, and the blue could
     land on a background it cannot be read on: the whole name takes the
     link's own colour there, which the system sets. */
  @media (forced-colors: active) {
    .first-name {
      fill: currentColor;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    height: 46px;
  }
`;

// On wide screens: "Let’s talk" over the links, both ending on the page's
// right edge. On phones and tablets a panel across the window under the
// bar, shown by the menu button: the links, then "Let’s talk".
export const Nav = styled.nav<{ $open: boolean }>`
  display: flex;
  flex-direction: column-reverse;
  align-items: flex-end;
  gap: 24px;
  pointer-events: auto;

  /* It fades in and slides down a little; closed, it is hidden from the
     keyboard and screen readers too (visibility flips after the fade).
     Solid, so the page under it never shows through. As tall as the window
     allows at the most, and it scrolls inside if the links don't fit. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    max-height: calc(100vh - ${({ theme }) => theme.layout.topBar.mobile}px);
    overflow-y: auto;
    padding: 8px ${({ theme }) => theme.layout.gutter.tablet}px 24px;
    color: ${({ theme }) => theme.colors.textPrimary};
    background: ${({ theme }) => theme.colors.topBar};
    border-top: 1px solid ${({ theme }) => theme.colors.headerLine};
    box-shadow: ${({ theme }) => theme.colors.brand.barShadow};
    visibility: ${({ $open }) => ($open ? "visible" : "hidden")};
    opacity: ${({ $open }) => ($open ? 1 : 0)};
    transform: translateY(${({ $open }) => ($open ? "0" : "-8px")});
    transition: ${({ $open }) =>
      $open
        ? "opacity 0.2s ease-out, transform 0.2s ease-out"
        : "opacity 0.2s ease-out, transform 0.2s ease-out, visibility 0s linear 0.2s"};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-inline: ${({ theme }) => theme.layout.gutter.mobile}px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const NavList = styled.ul`
  display: flex;
  gap: 40px;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    gap: 28px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    flex-direction: column;
    gap: 0;
  }
`;

// Semibold words in the page's heading colour (navy, white in the dark
// theme), 18px as the reference page's menu, that turn to the link colour
// under the pointer, nothing more: no pill behind a link and no line under
// it.
export const NavLink = styled.a`
  display: block;
  padding: 2px 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.textPrimary};
  text-decoration: none;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  /* Large tap targets in the menu panel, a rule between them. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding: 16px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};
  }
`;

// "Let’s talk": over the links on wide screens; on phones and tablets under the
// menu links.
export const MenuFooter = styled.div`
  display: flex;
  align-items: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    margin-top: 20px;
  }
`;

// An orange button with an arrow, 50px tall as on the reference page: the
// header's one call to action. Under the pointer it turns navy with white
// words, as the reference's does (popButton).
export const ContactLink = styled(ButtonLink)`
  padding: 11px 22px;
  font-size: 18px;
  line-height: 24px;
  font-weight: 600;
  white-space: nowrap;
  ${popButton}

  /* The arrow nudges forward under the pointer or keyboard focus, pointing
     on to the contact; still with reduced motion. */
  &::after {
    /* Decorative: the link's name stays "Let’s talk". */
    content: "→";
    content: "→" / "";
    display: inline-block;
    margin-left: 6px;
    transition: transform 0.2s ease-out;
  }

  &:hover::after,
  &:focus-visible::after {
    transform: translateX(4px);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 11px 22px;
    font-size: 18px;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after {
      transition: none;
    }

    &:hover::after,
    &:focus-visible::after {
      transform: none;
    }
  }
`;

// On phones and tablets the menu button is a blue square with three white
// lines, as on the reference page: 48px, with 8px corners. It darkens under
// the pointer.
export const MenuButton = styled.button`
  display: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    /* Flex, not grid: Safari before 16 doesn't centre a grid inside a
       button, and the lines sat at its top (issue #33). */
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 48px;
    height: 48px;
    padding: 0;
    pointer-events: auto;
    color: ${({ theme }) => theme.colors.brand.text};
    background: ${({ theme }) => theme.colors.brand.photo};
    border: 0;
    border-radius: ${({ theme }) => theme.borderRadiusSmall};
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background: ${({ theme }) => theme.colors.brand.background};
    }

    /* Forced colours: the button states both of its own colours, as a pair
       from the system palette, instead of trusting the engine to repaint it.
       Chromium replaces the author's colours with the palette, so the lines
       came out right on their own; WebKit matches the media query and keeps
       them (the Safari workflow, 2026-11-01). ButtonFace under ButtonText
       holds in either engine, since the palette defines them as a pair.
       Hover is pinned for the same reason. */
    @media (forced-colors: active) {
      color: ButtonText;
      background: ButtonFace;

      &:hover {
        color: ButtonText;
        background: ButtonFace;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// Three lines that turn into a cross while the menu is open.
export const MenuIcon = styled.span<{ $open: boolean }>`
  display: grid;
  gap: 5px;
  width: 20px;

  span {
    display: block;
    height: 3px;
    background: currentColor;
    border-radius: 1.5px;
    transition:
      transform 0.2s,
      opacity 0.2s;
  }

  /* Windows high contrast, and any other forced-colours mode, replaces the
     page's colours with the system palette: a background of currentColor is
     overridden with the colour behind it, which left the three lines the
     colour of the bar and the button looking empty. A system colour is
     honoured there, so the lines take the one the button's own text uses,
     which MenuButton sets to that same keyword rather than leaving it to
     the engine. */
  @media (forced-colors: active) {
    span {
      background: ButtonText;
    }
  }

  ${({ $open }) =>
    $open &&
    css`
      span:nth-child(1) {
        transform: translateY(8px) rotate(45deg);
      }

      span:nth-child(2) {
        opacity: 0;
      }

      span:nth-child(3) {
        transform: translateY(-8px) rotate(-45deg);
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    span {
      transition: none;
    }
  }
`;
