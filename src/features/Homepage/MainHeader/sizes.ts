// The hero's sizes that follow the band's width (cqi: the Band is the
// container), in one place, so the headline and the photo stay in balance as
// the window narrows.

// The headline's font size: 29px at 360px, 42px at 768px, 64px (the
// reference page's h1) from about 1256px. Two lines that meet at 768px, so
// it only ever shrinks as the window narrows, with no jump where the layout
// changes: the first holds on phones, where the headline has the full
// width, the second beside the photo.
export const headlineSize =
  "clamp(28px, max(17.5px + 3.19cqi, 4.51cqi + 7.4px), 64px)";

// "I don’t stop at green" on one line is 10.16 times its font size wide in
// Poppins Semibold (from the font's own advance widths, 2026-11-29), and
// the block behind "green" adds 0.44; with a little to spare, 10.8. The
// text column never gets narrower than that, so the photo can't push the
// headline onto two lines. Work it out again if the words or the font
// change.
export const headlineWidth = `calc(10.8 * ${headlineSize})`;

// The photo's panel: 344px tall beside the 64px headline and 267px beside
// the 42px one at 768px, shrinking slower than the headline, so it stays a
// little taller than the text beside it (the text barely shrinks: only the
// headline follows the width). It was 140px + 4 times the headline (396px
// at the widest) until 2026-11-30, when the roles under the bio were taken
// off the hero and the text beside the photo lost about 90px.
export const photoHeight = `calc(120px + 3.5 * ${headlineSize})`;

// The panel is a little taller than wide (9:10).
export const photoWidth = `calc(0.9 * ${photoHeight})`;

// The photo's column: the panel's width and the room it keeps on its right
// (15% of the column, Stage in Portrait/styled.ts), or the room that is
// left beside the one-line headline.
export const photoRoom = `calc(${photoWidth} / 0.85)`;

// Browsers without container queries (Safari before 16, still on Macs that
// skipped its updates) drop every rule with cqi, and the hero fell apart:
// one column, the photo 1160px wide under the text. So each size is set
// first in vw, the window's width, which the band all but fills; browsers
// that know cqi take the second rule.
export const inWindowWidth = (size: string) => size.replaceAll("cqi", "vw");
