import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
    html {
        box-sizing: border-box;
        overflow-y: scroll;
        /* Anchored sections land a little under the window's top edge.
           Until 2026-12-16 it was the header's own height and that air, so
           a linked section cleared the sticky bar; the bar is static at the
           top of the page now and covers nothing, so the air is all that is
           left to leave. */
        scroll-padding-top: 16px;

        @media (prefers-reduced-motion: no-preference) {
            scroll-behavior: smooth;
        }
    }

    /* The window's scrollbar in the page's own colours instead of the
       browser's grey: a slim thumb in the theme's interactive colour (the
       dark blue in the light theme, the soft blue in the dark one) in a lane left
       in the page's colour, so the bar reads as part of the site. Firefox,
       and Safari from 26.2, have no ::-webkit-scrollbar and take the standard
       properties below; Chromium ignores the pseudo-elements as soon as
       scrollbar-color is set, so each engine is given one of the two, never
       both. */
    @supports not selector(::-webkit-scrollbar) {
        html {
            scrollbar-width: thin;
            scrollbar-color: ${({ theme }) => theme.colors.primary} transparent;
        }
    }

    /* Only where a pointer can grab it: a width turns the system's overlay
       bar into a classic one, so the thumb stays in sight while the visitor
       reads. On a touch screen it would be clutter, since the system's own
       bar comes and goes with the scrolling. */
    @media (hover: hover) and (pointer: fine) {
        ::-webkit-scrollbar {
            width: 10px;
            height: 10px;
        }

        ::-webkit-scrollbar-track {
            background: transparent;
        }

        ::-webkit-scrollbar-thumb {
            /* A 6px thumb inside the 10px lane: the border is transparent and
               the fill stops at it. */
            background-color: ${({ theme }) => theme.colors.primary};
            background-clip: padding-box;
            border: 2px solid transparent;
            border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
            background-color: ${({ theme }) => theme.colors.primaryHover};
        }
    }

    *,
        ::before,
        ::after {
            box-sizing: inherit;
        }

    body {
        /* Full-width bands inside the content column reach the screen edges
           with 100vw, which includes the scrollbar; clip, never scroll, the
           sliver. "clip" keeps the sticky top bar working. */
        overflow-x: clip;
        font-family: ${({ theme }) => theme.fontBody};
        font-size: 18px;
        line-height: 1.6;
        color: ${({ theme }) => theme.colors.site.text};
        background: ${({ theme }) => theme.colors.site.background};
        word-break: break-word;
        -webkit-font-smoothing: antialiased;

        @media(max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
            font-size: 16px;
        }
    }

    /* **The theme changes as one picture, and nothing may lag behind it.**
       While it is applied (ThemeSwitch/spread.ts marks the document for
       those few frames) every transition on the page is off.

       The page's own background used to fade for 0.3 s while the sections,
       which have no transition, changed at once. The browser takes its
       picture of the new page in the frame after the change, so that
       picture held new sections on an old page colour, and the circle swept
       it over the old one: wherever the page's own colour shows — How I
       test, Skills, the room between the bands — the sections' edges stood
       out against it as a glimpse of the theme being left behind (the user,
       2026-12-13, twice). The buttons, the bar's fill and the cards' shadow
       all fade on a hover too, and were caught the same way.

       **The same holds while the layout changes width** (the user,
       2026-12-17): crossing 992px swaps the row of links for the phone
       menu, and the browser starts the menu's own closing transition, whose
       visibility waits for the block to roll up, on a media query's change
       as readily as on a click - so a shut menu stood open across the page
       for 0.30 s as the hamburger arrived (common/useLayoutChange.ts marks
       the document for the two frames it takes to paint the new shape). */
    html[data-theme-changing] *,
    html[data-theme-changing] *::before,
    html[data-theme-changing] *::after,
    html[data-layout-changing] *,
    html[data-layout-changing] *::before,
    html[data-layout-changing] *::after {
        transition: none !important;
    }

    ::selection {
        color: ${({ theme }) => theme.colors.textPrimary};
        background: ${({ theme }) => theme.colors.dev.border};
    }

    /* Semibold, as on the reference page: Poppins' bold is heavy at
       heading sizes. */
    h1, h2, h3, h4 {
        font-family: ${({ theme }) => theme.fontDisplay};
        font-weight: 600;
    }

    /* The skip link focuses <main>, and an opened case study takes focus too;
       neither is a control, so neither needs a ring. */
    [tabindex="-1"]:focus {
        outline: none;
    }

    :focus-visible {
        outline: 2px solid ${({ theme }) => theme.colors.primary};
        outline-offset: 3px;
    }

    /* The theme switch's circle (ThemeSwitch/spread.ts): the new page is
       shown through the growing circle over the old one, so neither fades,
       as the browser's own transition would.

       The group is held still as well, and both pictures keep the window's
       size at their own scale (the user, 2026-12-13: changing the theme
       showed the edges of the sections). Left to itself the browser
       animates the group from the old picture's size to the new one's and
       stretches each picture to fit, so where the two differ by as little
       as a pixel — a scrollbar that comes or goes with the theme, a page
       that ends a fraction lower — every band in the new picture lands
       slightly off its place in the old one, and the circle's edge draws
       that step as a line across each seam. object-fit: none keeps the
       pictures unscaled, and isolation: auto keeps them from being
       blended. */
    ::view-transition-group(root) {
        animation: none;
    }

    ::view-transition-image-pair(root) {
        isolation: auto;
    }

    ::view-transition-old(root),
    ::view-transition-new(root) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: none;
        object-position: top left;
        animation: none;
        mix-blend-mode: normal;
    }

    /* The references' grid rearranging (Recommendations/reflow.ts, 2026-12-16):
       one card opening takes a whole row and sends the others to new
       places, and the browser carries each of them there. Only the cards
       move, so the page's own picture must not: the rules above hold the
       old one still on purpose, for the circle to be drawn over, and here
       it would lie across the new layout for the whole change, so it is
       dropped and the new page stands under the travelling cards. */
    html[data-cards-moving]::view-transition-old(root) {
        display: none;
    }

    /* As long as a card takes to open: the same step as the card's own
       relief and the grid's other movements. */
    html[data-cards-moving]::view-transition-group(*),
    html[data-cards-moving]::view-transition-old(*),
    html[data-cards-moving]::view-transition-new(*) {
        animation-duration: 0.35s;
        animation-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
    }
`;
