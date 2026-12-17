// The page's colours as the browser reports them (getComputedStyle, toHaveCSS),
// named after src/core/App/theme.ts. They are written out here rather than
// imported from it on purpose: a test that took its expected colour from the
// code under test would follow a wrong colour there and never fail.
//
// Only the colours several specs share live here; a one-off shade, such as a
// translucent fill, stays in its spec next to the comment that explains it.
// A value read inside page.evaluate() runs in the browser, where these names
// do not exist: write the literal there.

export const WHITE = "rgb(255, 255, 255)";
// No background at all: what an element shows when a parent paints it.
export const TRANSPARENT = "rgba(0, 0, 0, 0)";

// The light theme.
// The page: an off-white with the faintest plum in it (#FAF9FA).
export const PAGE = "rgb(250, 249, 250)";
// The light bands (the hero, Experience) and the featured card (#EDE6EA).
export const SURFACE = "rgb(237, 230, 234)";
// How I use AI's band: a pale Wasabi (#EAF0C2).
export const WASABI_MIST = "rgb(234, 240, 194)";
// Plum Noir: the headings and the text (#1E1218). It was the footer's own
// colour in both themes until 2026-12-13 as well; see FOOTER.
export const PLUM_NOIR = "rgb(30, 18, 24)";
// Secondary text, the photo's panel and the menu button (#574850).
export const INK_MUTED = "rgb(87, 72, 80)";
// The accent on the light page (#4D6B14).
export const OLIVE = "rgb(77, 107, 20)";

// The dark theme, and every dark block.
// The accent on a dark block (#D9E436).
export const WASABI = "rgb(217, 228, 54)";
// The dark page (#22161D).
export const NIGHT = "rgb(34, 22, 29)";
// The dark bands (#30232B).
export const NIGHT_BAND = "rgb(48, 35, 43)";
// The footer, the same in both themes: the dark bands' plum, so the dark
// page's wave into it shows (#30232B, since 2026-12-13; Plum Noir until
// then, which the dark page was 1.04:1 from).
export const FOOTER = "rgb(48, 35, 43)";
// The dark cards, the raised top bar and the featured card (#3F2F39).
// The navigation's panels take it in both themes since 2026-12-17: the
// menu across the window, and the panel of the strategy's five pages.
export const NIGHT_CARD = "rgb(63, 47, 57)";
// A see-through white on a dark block: the bar's hairline along its foot
// and the rule between its two groups of links, where it stands on a
// photograph or a dark band (#FFFFFF at 0.2).
export const QUIET_WHITE = "rgba(255, 255, 255, 0.2)";
// The fill a row of the pages panel takes under the pointer, from the
// keyboard and on the page being read (#FFFFFF at 0.22, 1.36:1 on the
// panel, since 2026-12-17: at 0.14 two neighbouring rows ran together).
export const ON_DARK_ROW = "rgba(255, 255, 255, 0.22)";
// How I use AI's band in the dark theme (#3A2933).
export const NIGHT_AI = "rgb(58, 41, 51)";
// The dark theme's near-white text (#F7F4F6).
export const NIGHT_TEXT = "rgb(247, 244, 246)";
