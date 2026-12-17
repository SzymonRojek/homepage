import styled, { css } from "styled-components";
import { ButtonLink, popButton } from "../ButtonLink";
import { contentColumn } from "../../../core/App/contentColumn";
import WordmarkSvg from "./wordmark.svg?react";
import ChevronDown from "../Recommendations/chevron.svg?react";

// The header, after the reference page's (findfusion.org.uk): a strip
// across the whole window **at the very top of the page, where it stays
// since 2026-12-16** (the user: the navigation is always at the very top,
// whatever the screen, and moving the scroll is not to make it appear – he
// had had enough of the effect). It stands in the flow, so the page scrolls
// past it and nothing of it follows the window: scrolling does not move it,
// fill it or bring it back, and it reads the scroll nowhere. `useBarState`,
// which did on every frame, is gone with the four behaviours it drove – the
// whole strip sliding out of sight from the first step down and returning
// raised on the way up, the fill that arrived with that step and faded back
// near the top, the hold that kept it in sight while a link's smooth scroll
// ran, and the rule that kept it away while a reload went back to its place.
// Anchored sections land at the top of the window now, with a little air
// (`scroll-padding-top` in GlobalStyle), since nothing of the bar is there
// to cover them.
//
// The hero starts under it: its negative margin is its own height, so the
// photograph runs on behind the wordmark and the links, which stand white
// on it (`data-on-dark`). Up to tablets it is one row. On wide screens only
// its contents take clicks, so the hero takes the rest of the strip's area.
//
// **The strip has no background in any state** (the user, 2026-12-16: the
// brown fill off too). The last one left was the dark theme's card colour
// (`topBar`, `#3F2F39`) at 94% with the page blurred under it and a plum
// shadow, which it wore while the phone menu stood open, the panel hanging
// solid from its foot; on a phone the menu can only be opened at the top of
// the page now, where the photograph is behind the strip either way, so the
// row reads the same open as closed and the panel carries its own colour.
//
// **A line along its foot** (the user, 2026-12-16, after terraquest.co.uk,
// whose navigation carries one): the bar's own hairline, `headerLine`, the
// colour of the rule between its two groups of links, and a see-through
// white where the strip stands on a photograph, so the edge of the
// navigation reads there too. It is the bar's whole edge, and the only
// thing it draws of itself.
// The page's banner landmark: the wordmark, the section links and the call
// to action, which a screen reader finds as the site's header.
export const Bar = styled.header`
  position: relative;
  z-index: 10;
  height: ${({ theme }) => theme.layout.topBar.desktop}px;
  margin-bottom: -${({ theme }) => theme.layout.topBar.desktop}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  background: transparent;
  border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};
  box-shadow: none;
  /* The strip itself lets clicks through to the hero behind it; its
     contents take their own. */
  pointer-events: none;

  /* On a photograph: the line is a see-through white, as the words beside
     it are white. */
  &[data-on-dark] {
    border-bottom-color: ${({ theme }) => theme.colors.brand.quietBorder};
  }

  /* One row, and like the wide strip it shows nothing of itself, so the
     photograph runs on behind the wordmark and the menu button (the user,
     2026-12-02; it was filled from the start until then, as the reference's
     phone header is). The row takes clicks here, since the menu button
     stands in it. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    height: ${({ theme }) => theme.layout.topBar.mobile}px;
    margin-bottom: -${({ theme }) => theme.layout.topBar.mobile}px;
    pointer-events: auto;
    /* No line under the row here (the user, 2026-12-17: it read as a thick
       one, the panel's own top line falling right under it). The strip
       keeps its edge on wide screens, where it is all the bar draws. */
    border-bottom: 0;

    /* **The row keeps its own background with the menu open** (the user,
       2026-12-17: "po kliknieciu hamburega niezmieniaj bgc"): it is bare,
       so the photograph behind it stays in sight and the menu comes down
       from under a strip that has not changed. It took the menu's colour
       for an hour that day, on a first reading of "caly bgc ma byc taki
       sam", which turned out to mean the menu's own background, not the
       bar's.

       It is also why the bar has no fill in any state since 2026-12-16:
       the fill used to say the page had moved, and nothing else. */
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

  /* Bare on the references page's photograph: the name is white, as every
     word on a dark block is. */
  [data-on-dark] & {
    color: ${({ theme }) => theme.colors.brand.text};
  }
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

  /* On the photograph the accent is Wasabi in both themes: the light
     theme's olive is 2.97:1 on Plum Noir. */
  [data-on-dark] & .first-name {
    fill: ${({ theme }) => theme.colors.brand.accent};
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

  /* Up to tablets this is the window the menu slides through, and nothing
     else: it has no colour of its own, and what it does is clip. The panel
     itself (MenuSheet) hangs from the bar's bottom edge and is pulled up
     behind it when it is shut, so the whole block - its colour and its
     links together - comes down from under the bar and goes back under it
     (the user, 2026-12-17: "linki maja wjezdzac wraz z otwieraniem sie
     navigacji", "navigacja ma sie zwijac pod topbar").

     It was a grid of one row growing from 0fr to 1fr for a few hours that
     day, which revealed the links where they already stood rather than
     bringing them in, and could not shrink past the panel's own padding,
     so the last 32px of a closing menu went at once: the jump he saw.
     Closed, visibility keeps the panel from the keyboard, from screen
     readers and from the pointer, and it waits for the slide to end.
     The foot of the window is 24px of room for the panel's shadow, which
     the clip would otherwise cut off at its bottom edge. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    overflow: hidden;
    padding-bottom: 24px;
    /* One colour in both themes at the user's word (2026-12-17): the
       navigation is not to change with the page behind it. The dark
       theme's own panel colour is the one both take, so what changed is
       the light theme, where this panel was white; its links were already
       white there, the bar carrying data-on-dark over the hero's
       photograph, and they are white here by their own rule now, not by
       the band's. */
    color: ${({ theme }) => theme.colors.brand.text};
    visibility: ${({ $open }) => ($open ? "visible" : "hidden")};
    transition: ${({ $open }) =>
      $open ? "none" : "visibility 0s linear 0.35s"};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// What the panel holds, in one grid row so the panel can unroll it: the
// links and "Let’s talk". On wide screens it is nothing at all (display:
// contents), the two standing in the bar's own column as they always did.
// **Its words are set further in from the left since 2026-12-17** (the
// user: "wszystkie linki daj wiekszy odstep od lewej"), a gutter and 16px
// more.
export const MenuSheet = styled.div<{ $open: boolean }>`
  display: contents;

  /* The panel itself: solid, so the page under it never shows through, as
     tall as the window allows at the most and scrolling inside if the
     links don't fit. Shut, it stands a whole height above the window that
     clips it (Nav), which is the bar's own bottom edge, so it is simply
     not on the page; opening slides it down into place with everything on
     it, and closing takes it back under the bar. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
    max-height: calc(100vh - ${({ theme }) => theme.layout.topBar.mobile}px);
    overflow-y: auto;
    padding: 8px ${({ theme }) => theme.layout.gutter.tablet}px 24px;
    padding-left: ${({ theme }) => theme.layout.gutter.tablet + 16}px;
    background: ${({ theme }) => theme.colors.brand.panel};
    box-shadow: ${({ theme }) => theme.colors.brand.barShadow};
    transform: ${({ $open }) => ($open ? "none" : "translateY(-100%)")};
    transition: transform 0.35s ease-out;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-right: ${({ theme }) => theme.layout.gutter.mobile}px;
    padding-left: ${({ theme }) => theme.layout.gutter.mobile + 16}px;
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

// The links fall into two groups since 2026-12-13 (the user's pick): the
// four that scroll within the homepage, then the two that load a page of
// their own, References and the test strategy. $parted marks the second
// group's first item, which carries the break: in the row a hairline
// standing in the middle of its own gap, which the gap widens by 12px to
// make room for (the six labels have about 200px to spare at 992px, the
// narrowest full-width size, and "Test strategy" takes about 35px more
// than "This site" did); in the menu, where the links are a column with a
// rule under each, a little space over it instead, since a second rule
// there would say nothing. The hairline is the menu's own line colour and it is
// decoration, so it is drawn, never an element.
export const NavItem = styled.li<{ $parted?: boolean }>`
  ${({ $parted, theme }) =>
    $parted &&
    `
      position: relative;
      margin-left: 12px;

      &::before {
        content: "";
        position: absolute;
        top: 50%;
        left: -26px;
        width: 1px;
        height: 20px;
        transform: translateY(-50%);
        background-color: ${theme.colors.headerLine};
      }

      [data-on-dark] &::before {
        background-color: ${theme.colors.brand.quietBorder};
      }

      @media (max-width: ${theme.breakpoints.tabletHorizontalMax}px) {
        &::before {
          left: -20px;
        }
      }

      @media (max-width: ${theme.breakpoints.tabletVerticalMax}px) {
        margin-left: 0;
        padding-top: 8px;

        &::before {
          content: none;
        }
      }
    `}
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

  /* Bare on the references page's photograph: white words, Wasabi under the
     pointer, as on every dark block. */
  [data-on-dark] & {
    color: ${({ theme }) => theme.colors.brand.text};

    &:hover {
      color: ${({ theme }) => theme.colors.brand.accent};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  /* Large tap targets in the menu panel. The panel is a dark block in both
     themes since 2026-12-17, so the words are white there whatever the
     theme and whatever stands behind the bar, and **nothing is ruled off**
     (the user, the same day: "usun te linie poziome wszystkie"): a rule
     under every link stood there until then, the menu's one piece of
     drawing. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding: 16px 0;
    color: ${({ theme }) => theme.colors.brand.text};

    &:hover {
      color: ${({ theme }) => theme.colors.brand.accent};
    }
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

  /* In the menu panel, a dark block in both themes since 2026-12-17, it is
     the dark block's own button, as the footer's is: Wasabi with the dark
     page's ink on it (12.6:1), where the light theme's olive would be
     2.97:1. In the bar on wide screens it keeps popButton. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    color: ${({ theme }) => theme.colors.brand.onAccent};
    background: ${({ theme }) => theme.colors.brand.accent};
    border-color: ${({ theme }) => theme.colors.brand.accent};

    &:hover,
    &:focus-visible {
      color: ${({ theme }) => theme.colors.brand.onAccent};
      background: ${({ theme }) => theme.colors.brand.accentHover};
      border-color: ${({ theme }) => theme.colors.brand.accentHover};
    }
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
    /* **Wasabi, with the dark page's ink for its three lines, since
       2026-12-16** (the user), the one accent on a phone's bar; it was the
       muted plum with white lines, as on the reference page, until then.
       The pair is the accent's own (12.6:1), so the lines are legible on it
       and white never touches it: white on Wasabi is 1.3:1. Under the
       pointer it deepens by a step, as the other accent controls do. */
    color: ${({ theme }) => theme.colors.brand.onAccent};
    background: ${({ theme }) => theme.colors.brand.accent};
    border: 0;
    border-radius: ${({ theme }) => theme.borderRadiusSmall};
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background: ${({ theme }) => theme.colors.brand.accentHover};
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

// "Test strategy" with its pages (added 2026-12-13, the user's choice of a
// dropdown in the bar, named "This site" until later that day): the item
// anchors the panel, which hangs under it.
export const SiteItem = styled.li`
  position: relative;
`;

export const SiteRow = styled.span`
  display: flex;
  align-items: center;

  /* In the menu panel the label keeps its full-width row: the pages are
     simply listed under it (SiteSubList). */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
  }
`;

// "Test strategy" on wide screens: the one item in the bar that opens
// rather than leading anywhere, since 2026-12-13, when the hub page it used
// to link to went. It wears the links' own look, with a chevron that turns
// while the pages are open, and it is a button, so the keyboard and screen
// readers meet a control that says what it does (aria-expanded) instead of
// a link to nowhere.
export const SiteToggle = styled.button`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 2px 0;
  font-family: inherit;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.textPrimary};
  background: none;
  border: 0;
  cursor: pointer;
  transition: color 0.2s;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }

  /* Bare on the references page's photograph: white words, Wasabi under the
     pointer, as on every dark block. */
  [data-on-dark] & {
    color: ${({ theme }) => theme.colors.brand.text};

    &:hover {
      color: ${({ theme }) => theme.colors.brand.accent};
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// The same words in the phone and tablet menu, where they open and close
// the five pages (the user, 2026-12-17): a control, with a chevron that
// turns, as the item on wide screens is. It was a plain label from
// 2026-12-13, when the hub page went and left it leading nowhere, until
// then: the pages stood open under it and nothing there toggled. The words
// are the button's own text node, not a span inside it, so a test can
// still find the label by its words and step up to the row that holds the
// caption.
export const SiteMenuToggle = styled.button`
  display: none;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 16px 0 2px;
  font-family: inherit;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  text-align: left;
  color: ${({ theme }) => theme.colors.brand.text};
  background: none;
  border: 0;
  cursor: pointer;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: flex;
  }
`;

// The caption under "Test strategy" (2026-12-13, the user's ask): the one
// thing the label itself no longer says, that the strategy is about the
// page the visitor is standing on. A quiet line of plain words, not a
// spaced capital label: in a menu those read as a template. In the panel it
// stands over the five rows, lined up with their left edge (their own
// padding is 10px 12px): it lined up with their words until 2026-12-17,
// when a drawing took the first 40px of every row and an indent that deep
// would have left the caption hanging in the middle of the panel.
export const SiteCaption = styled.span`
  display: block;
  padding: 10px 12px 8px;
  font-size: 13px;
  line-height: 1.3;
  /* The muted words of a dark block (6.7:1 on it), since 2026-12-17: the
     caption stands on the sub-navigation's own colour in both themes. */
  color: ${({ theme }) => theme.colors.brand.muted};
`;

// The same caption in the phone and tablet menu, where it stands under the
// label and over the block of pages: the panel around it is a dark block
// in both themes too, so it keeps the dark block's muted words.
export const SiteMenuCaption = styled(SiteCaption)`
  display: none;
  padding: 0 0 10px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
  }
`;

export const SiteChevronIcon = styled(ChevronDown)<{ $open: boolean }>`
  width: 16px;
  height: 16px;
  transform: rotate(${({ $open }) => ($open ? "180deg" : "0deg")});
  transition: transform 0.2s;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// The caption and the five pages, floating under the item on a solid
// panel. It fades in and slides down a little, as the menu panel does;
// closed, display: none keeps it from the keyboard and screen readers, and
// the build's copy carries it closed. Its ::before covers the gap between
// the item and the panel, so a pointer crossing that gap never leaves the
// item and the panel does not flicker shut. It was the list itself until
// 2026-12-13, when the caption came and a list could no longer hold it.
export const SitePanel = styled.div<{ $open: boolean }>`
  position: absolute;
  top: calc(100% + 16px);
  right: -8px;
  z-index: 1;
  /* **It comes in from the bar's bottom edge** (the user, 2026-12-17:
     "niech subnavigacja wjezdza od top nav bar od dolnej krawedzi"), as
     the phone menu does: one grid row growing from 0fr to 1fr, the block
     unrolling downward over the page with its words clipped until there is
     room for them. It appeared whole, fading and nudging 8px down
     (panelArrive), until then. Closed it is hidden rather than display:
     none now - visibility keeps it from the keyboard and screen readers
     just the same, and a box that is not laid out cannot be animated into
     place. */
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? "1fr" : "0fr")};
  visibility: ${({ $open }) => ($open ? "visible" : "hidden")};
  transition: ${({ $open }) =>
    $open
      ? "grid-template-rows 0.3s ease-out"
      : "grid-template-rows 0.3s ease-out, visibility 0s linear 0.3s"};
  /* Wide enough for the longest of the five lines under a title
     ("Playwright, page objects, lint rules") to stand on one line beside
     the drawing: 380px leaves its column 300px. It was 280px while the
     rows were titles alone. */
  min-width: 380px;
  /* One colour in both themes, at the user's word (2026-12-17): the
     navigation is not to change with the page under it. It is a dark
     block, as the footer is - brand.dark is one colour in both themes and
     the brand set holds that block's words - which is also what the
     reference page's menu is. It followed the theme (topBar, headerLine)
     until that day. */
  background: ${({ theme }) => theme.colors.brand.panel};
  border: 1px solid ${({ theme }) => theme.colors.brand.quietBorder};
  border-radius: 12px;
  box-shadow: ${({ theme }) => theme.colors.brand.barShadow};

  &::before {
    content: "";
    position: absolute;
    top: -16px;
    right: 0;
    left: 0;
    height: 16px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// What the panel holds, in its one row: the caption and the five pages.
// The padding is here and not on the panel, or a closed panel would show
// as a 16px sliver of its own colour.
export const SitePanelSheet = styled.div`
  min-height: 0;
  overflow: hidden;
  /* Sideways only: the 8px at the top and the foot are the caption's and
     the list's, or they would hold the sheet 18px tall however far the
     panel had rolled up, and those last pixels would go at once at the
     end of the roll (2026-12-17, with the same jump in the phone menu). */
  padding: 0 8px;
`;

// The pages themselves, under the caption.
// A little room between the rows, so each reads as an area of its own on
// a flat dark panel (the user, 2026-12-17: "brakuje odstepow"); they stood
// edge to edge until then, which ran the fills of two neighbours together.
export const SitePanelList = styled.ul`
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0 0 8px;
  list-style: none;
`;

// A row of the panel: the page's drawing, its title and one line of what
// it holds (2026-12-17, the user, after terraquest.co.uk). The drawing
// spans both lines down the left, so the two lines of words share one
// column and a long line wraps under itself rather than under the drawing.
// It was a title alone until then, and a flex row with a number beside the
// title ($parted on the first, "The case study") until 2026-12-13, when
// the user had both the case-study link and the numbers taken out.
//
// The whole row answers, as the reference page's menu does: a soft fill
// (`secondaryHover`, what every secondary control on the site takes) under
// the pointer and from the keyboard, and the same fill standing on the
// page being read, whose title is the accent with it.
export const SitePanelLink = styled.a`
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 14px;
  align-items: center;
  padding: 10px 12px;
  color: ${({ theme }) => theme.colors.brand.text};
  text-decoration: none;
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
  transition:
    color 0.2s,
    background-color 0.2s;

  &:hover,
  &:focus-visible {
    background: ${({ theme }) => theme.colors.brand.row};
  }

  /* The page being read keeps that fill and its title in Wasabi, and
     nothing else: a 3px bar of the accent down its left edge, as the list
     beside those pages marks the open one, stood there for minutes on
     2026-12-17 and the user had it out. */
  &[aria-current="page"] {
    color: ${({ theme }) => theme.colors.brand.accent};
    background: ${({ theme }) => theme.colors.brand.row};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

// The drawing, down the left of both lines: the muted colour with one
// stroke in the accent, as How I test's stage drawings are.
export const SitePanelIcon = styled.span`
  grid-row: span 2;
  width: 26px;
  height: 26px;
  color: ${({ theme }) => theme.colors.brand.muted};

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .accent {
    stroke: ${({ theme }) => theme.colors.brand.accent};
  }
`;

export const SitePanelTitle = styled.span`
  grid-column: 2;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
`;

// What the page holds, in three to five words (`menuLine` in pagesData):
// the one thing the title cannot say.
export const SitePanelLine = styled.span`
  grid-column: 2;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.brand.muted};
`;

// The same five pages in the phone and tablet menu, under the label and
// its caption: the sub-navigation's own dark block, as the panel on wide
// screens is, with the same rows in it (2026-12-17), so the five look the
// same wherever they are met and keep one colour in both themes. It opens
// and closes with the label above it; closed, `display: none` keeps it
// from the keyboard and screen readers. It was an indented list of plain
// links, each under a hairline, always open, until that day.
// The five pages in the phone menu: no block of their own since
// 2026-12-17, at the user's word that the menu is to be one background
// ("caly bgc ma byc taki sam"). They stood on a step of Plum Noir under
// the panel for an hour that day; what marks a row now is its own fill,
// which is why that fill was lifted to 22% the same hour.
export const SiteSubSheet = styled.div<{ $open: boolean }>`
  display: none;

  /* It unrolls under the label as the panel does under the bar, and closed
     it is hidden rather than left out, so the slide has a box to animate. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: grid;
    grid-template-rows: ${({ $open }) => ($open ? "1fr" : "0fr")};
    /* **inherit, never visible** (2026-12-17): a child that says visible
       shows itself even inside a hidden parent, which is how the five
       stood painted across the page while the menu was shut - the menu
       panel is hidden there, and this block undid it. Open, it follows
       the panel; shut, it hides itself whatever the panel says. */
    visibility: ${({ $open }) => ($open ? "inherit" : "hidden")};
    margin: 4px 0 12px;
    transition: ${({ $open }) =>
      $open
        ? "grid-template-rows 0.3s ease-out"
        : "grid-template-rows 0.3s ease-out, visibility 0s linear 0.3s"};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const SiteSubList = styled.ul`
  display: grid;
  gap: 6px;
  min-height: 0;
  overflow: hidden;
  margin: 0;
  /* The 8px over the first row and under the last are the rows' own, not
     the list's: padding here would hold the list 16px tall however far
     the block had rolled up, and those last 16px would go at once at the
     end of the roll, which is the jump the menu itself had. */
  padding: 0 8px;
  list-style: none;

  > li:first-child {
    padding-top: 8px;
  }

  > li:last-child {
    padding-bottom: 8px;
  }
`;
