// The hero's sizes that follow the band's width (cqi: the Band is the
// container), in one place, so the headline and the photo stay in balance as
// the window narrows.

// The headline's font size: 32px at 360px, 47px at 768px, 80px from about
// 1256px (see Headline).
export const headlineSize = "clamp(32px, max(19px + 3.6cqi, 7cqi - 8px), 80px)";

// "I don’t stop at green" on one line is 9.76 times its font size wide (the
// tilted block included); the text column never gets narrower than that, so
// the photo can't push the headline onto two lines. The figure was measured
// while the line still ended in a full stop (dropped on 2026-11-04 with the
// page's other headings), so the reserve is now a touch generous, which only
// ever keeps the headline on one line; measure it again if the words change.
export const headlineWidth = `calc(9.76 * ${headlineSize})`;

// The photo's height: 345px beside the 80px headline, shrinking at under a
// third of the headline's rate, so it stays about as tall as the text beside
// it (the text barely shrinks: only the headline follows the width). It used
// to follow the band's width alone and fell to two thirds of the text's
// height by 768px, looking small next to the headline. Until 2026-11-27 it
// was 225px + 1.875 times the headline (375px at the widest): the bio was
// then shortened to two lines on a wide screen, the text block lost a line
// and the photo stood 1.35 times as tall as the text, over the 1.3 the
// layout spec allows, so the photo came down with it (the user's choice).
// On 2026-11-29 the job title over the headline was removed and the text
// lost that line too; this time he kept the photo's size, since nothing
// beside the headline moved (on a desktop the photo's top is level with the
// headline's), and the layout spec measures from the headline instead, with
// its limit at 1.5.
export const photoHeight = `calc(248px + 1.21 * ${headlineSize})`;

// Browsers without container queries (Safari before 16, still on Macs that
// skipped its updates) drop every rule with cqi, and the hero fell apart:
// one column, the photo 1160px wide under the text. So each size is set
// first in vw, the window's width, which the band all but fills; browsers
// that know cqi take the second rule.
export const inWindowWidth = (size: string) => size.replaceAll("cqi", "vw");
