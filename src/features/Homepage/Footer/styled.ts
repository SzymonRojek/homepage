import styled, { keyframes } from "styled-components";
import { cursor } from "../../../common/useTypewriter";
import { contentColumn } from "../../../core/App/contentColumn";
import { Wave as WaveStrip, waveHeight } from "../Wave";

// The background circle's radius at each width: a quarter of it shows. The
// phone's was 100px until 2026-12-17, when the © line came to stand centred
// at the foot of the footer in one colour: at 100px the circle reached its
// first letter or two on a 360px screen, and a muted word on Wasabi is
// 2.3:1. 72px keeps the corner clear of the line's own box at 360px, with
// the line centred in a 328px column.
const circle = { desktop: 170, laptop: 160, tablet: 130, mobile: 72 };

// The scroll-up button's size, the reference's own 48px: over the 44px a
// finger needs, so it is the same at every width.
const scrollUpSize = 48;

// A full-width footer on the page's darkest navy, in both themes, as the
// reference page closes on its own. A Wasabi circle in its background since
// 2026-12-01, centred on the bottom-left corner, like the one on the
// featured project card (a soft ring stood there until 2026-11-29). It
// meets the last section (References, on its own band) edge to edge.
// "clip", not "hidden": a hidden overflow is a scroll container, and a jump to
// #contact at the end of the page scrolled the footer itself, cutting off
// the space above its heading.
export const Wrapper = styled.footer`
  position: relative;
  overflow: clip;
  color: ${({ theme }) => theme.colors.brand.text};
  background-color: ${({ theme }) => theme.colors.brand.dark};
  /* The circle is part of the footer's background, not an element: it
     moves nothing and nothing moves for it (the user, 2026-12-01). Nothing
     is written over it either since 2026-12-17: the © line, which used to
     stand in that corner with its letters painted dark where the circle lay
     behind them, now stands under the icons, in one colour, and the circle
     is smaller than its own space on a phone (see below). */
  --circle: ${circle.desktop}px;

  background-image: radial-gradient(
    circle var(--circle) at 0 100%,
    ${({ theme }) => theme.colors.brand.accent} calc(var(--circle) - 0.5px),
    transparent var(--circle)
  );
  background-repeat: no-repeat;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    --circle: ${circle.laptop}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    --circle: ${circle.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    --circle: ${circle.mobile}px;
  }

  /* Forced colours would paint it as a disc of the text colour. */
  @media (forced-colors: active) {
    background-image: none;
  }

  *:focus-visible {
    outline-color: ${({ theme }) => theme.colors.brand.accent};
  }
`;

// The wave the footer opens on (see Wave): the last band's colour dipping
// into the footer. It lies over the footer's top, out of the flow, and the
// letter starts its height lower, so the heading keeps the section's space
// under it.
export const Wave = styled(WaveStrip)`
  position: absolute;
  top: 0;
  left: 0;
`;

export const Inner = styled.div`
  ${contentColumn}
  position: relative;
`;

// The thanks on the left, the note on the right; one column on phones
// alone. **It kept the two columns down to 768px on 2026-12-17**, at the
// user's word after the heading was measured at every width: a portrait
// tablet now reads the footer as a desktop does. Below 992px they are even
// (1fr 1fr) with a 32px gap, and the heading is 28px there, which is what
// the change took: in the 0.8fr column of the wide layout "Let’s ship
// something" is 328px against 259px of room at 768px, and the heading's
// ending cannot wrap (see Heading), so it would have run out of its column
// rather than break. Even columns give it 336px, and 28px type brings the
// line to 287px, clear of the 4% that CI's fallback font runs wider than
// Poppins.
export const Letter = styled.section`
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: 56px;
  align-items: start;
  padding-top: calc(
    ${({ theme }) => theme.layout.section.desktop}px + ${waveHeight}
  );

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: 1fr 1fr;
    gap: 32px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    grid-template-columns: 1fr;
    gap: 18px;
    padding-top: calc(
      ${({ theme }) => theme.layout.section.mobile}px + ${waveHeight}
    );
  }
`;

// The typing cursor's blink in the heading (see Heading): on for the first
// half, off for the second, and off at the very end too, so a blink that
// ends stays off.
const blink = keyframes`
  50%,
  100% {
    border-right-color: transparent;
  }
`;

// Smaller than the hero's headline (it was 46px and broke into four lines in
// its column on large screens), so the question reads in two or three.
export const Heading = styled.h2`
  margin: 0;
  font-size: 40px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.colors.brand.text};
  text-wrap: balance;

  /* **The heading is two lines at every width since 2026-12-17** (the
     user: always one under the other, as it was at the start): the ending
     is a block of its own, so "Let’s ship something" keeps the first line
     and "that users can trust" the second, where from about 1100px up the
     whole line had fitted across. The ending is one line itself, never
     broken inside (the user, 2026-12-02), which is what carries "that"
     down with it. */
  span {
    display: block;
    white-space: nowrap;
  }

  /* "users can trust" in the accent: Wasabi on the dark footer, 13:1, in
     both themes (since 2026-12-02). While it is typed (useTypewriter), its
     own words turn clear and the typing is drawn over them in the same
     Wasabi, a cursor after the letters; screen readers keep the last
     words. */
  em {
    position: relative;
    /* A block of its own line, not an inline box: an inline box is as tall
       as the font's ascent and descent (1.4em in Poppins, more than the
       1.2 line), so the typing drawn from its top sat 0.1em higher than
       its own words and jumped down as they came back (the user saw it,
       2026-12-02). As an inline-block it has the line's own metrics, the
       same as the typing over it, and its words keep their baseline. */
    display: inline-block;
    font-style: normal;
    white-space: nowrap;
    color: ${({ theme }) => theme.colors.brand.accent};
  }

  /* Only where the typing can be hidden from screen readers (the empty
     text after the slash): elsewhere the words show as they are. */
  @supports (content: "a" / "") {
    em[data-shown] {
      color: transparent;
    }

    em[data-shown]::after {
      content: attr(data-shown);
      content: attr(data-shown) / "";
      position: absolute;
      top: 0;
      left: 0;
      padding-right: 0.06em;
      color: ${({ theme }) => theme.colors.brand.accent};
      white-space: pre;
      /* The cursor: a thin bar after the letters, solid as it types. */
      border-right: 0.07em solid currentColor;
    }

    /* Then a blink at the end of the line, gone at the end of its "off",
       held there (forwards) until the typing is taken away (cursor and
       timing.rest in useTypewriter): no fade, the user's word, and no
       flash, as a blink that ended came back solid for a moment until
       2026-12-02. One blink, so all of it, typing and blink, ends within
       5 s, past which WCAG 2.2.2 wants a way to stop it. */
    em[data-idle]::after {
      animation: ${blink} ${cursor.blink}ms steps(1) ${cursor.blinks} forwards;
    }
  }

  /* Narrower column on small laptops and landscape tablets. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    font-size: 32px;
  }

  /* From a portrait tablet down, where the two columns are even and half
     as wide: 28px keeps both lines inside the left one (see Letter). */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    font-size: 28px;
  }
`;

// The note and the button. Only the note is kept narrow, so the button can
// reach the content's right edge below desktops.
export const Message = styled.div``;

// What matters to me in a team, in my own words. About 70 characters a line,
// as in the hero's bio.
export const Note = styled.p`
  max-width: 36em;
  margin: 0;
  font-size: 18px;
  line-height: 1.77;
  color: ${({ theme }) => theme.colors.brand.muted};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 16px;
  }
`;

// The footer's one action: the address itself, as the button. The
// "Email me" mailto: that used to sit here was dropped on 2026-10-20 — it
// did nothing at all for a visitor whose machine has no mail app registered,
// and failed silently. This says what it is and what it does: click it and
// the address is on the clipboard. It keeps the old button's weight and
// place, so the footer still closes on one bright block.
//
// **It is Wasabi in both themes since 2026-12-17** (the user: "przy zmianie
// mode color ma byc zawsze ten sam th wasabi"), the dark block's own accent
// (`brand.accent`, with the dark page's ink on it, 13:1), as the footer,
// the navigation and the pages' opening band already keep one colour
// through a change of theme. It was filled like "Let’s talk" from
// 2026-12-16 until then — the same `brand.pop` as the header's call to
// action, the olive with white words in the light theme and Wasabi in the
// dark one — so that the page's two buttons were one button in two places;
// in the light theme they now differ. **And it answers to
// a click, not to the pointer** (his word the same day): the hover change
// is gone, and the fill turns on the press instead, to the pair the call
// to action keeps for that (`ctaHover`: Plum Noir with white words in the
// light theme, white with black in the dark), which the Wasabi "Copied"
// bar then rises over in either theme. Until that day it was white with
// black words (21:1) and a white edge, turning the muted plum with white
// words under the pointer, all of it fading over 0.3 s, as the reference
// page's footer button does (the user, 2026-11-30; it was mint for a day,
// and orange like the header's "Contact" for an hour).
export const CopyAction = styled.button`
  position: relative;
  /* Clips the "Copied" bar to the button while it comes and goes. */
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 24px;
  /* 2 + 10 + 20 + 10 + 2 = a 44px target, the enhanced size in WCAG
     2.5.5. */
  padding: 10px 20px;
  font: inherit;
  font-size: 17px;
  line-height: 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.brand.onAccent};
  background: ${({ theme }) => theme.colors.brand.accent};
  border: 2px solid ${({ theme }) => theme.colors.brand.accent};
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
  cursor: pointer;
  transition:
    background-color 0.3s ease-in,
    color 0.3s ease-in,
    border-color 0.3s ease-in,
    transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Pressed, it gives a little under the finger, at once, and springs back
     as it is let go, a touch past its size and home (the user, 2026-12-03:
     a click you can feel). Flat still: no shadow. */
  &:active {
    transform: scale(0.96);
    transition:
      background-color 0.3s ease-in,
      color 0.3s ease-in,
      border-color 0.3s ease-in,
      transform 0.08s ease-out;
  }

  /* The press is what changes it, and nothing else: it holds its fill
     under the pointer (the user, 2026-12-16). **And copied, it changes no
     colour at all: the words "✓ Copied" rise through it and that is the
     whole answer** (his word the same day, after two fills had been tried
     on the press and each read as a colour arriving — the call to action's
     second pair, which is white in the dark theme, and then the muted
     plum, which read as brown). The bar that carries those words takes the
     button's own fill (Stamp below), so it covers the address underneath
     without anything appearing to change but the words. */

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active {
      transform: none;
      transition: none;
    }
  }

  svg {
    width: 17px;
    height: 17px;
    flex-shrink: 0;
  }

  /* **It follows the letter's own shape since 2026-12-17** (the user): in
     two columns, the heading beside the note, it starts under the note,
     where its words start; stacked in one column, with the heading and the
     note both on the left, it is simply centred ("jak mamy heading i text
     z lewej strony to email button niech bedzie wycentrowany"), so the
     switch is the letter's own: a phone, since the letter kept its two
     columns down to 768px later that day. It sat on the content's right
     edge below desktops from 2026-11-30 until that day, which is what
     keeping only the note to 36em was for. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    display: flex;
    width: fit-content;
    margin-left: auto;
    margin-right: auto;
  }
`;

// The address, in the button's own semibold.
export const AddressText = styled.span`
  /* Text in a button cannot be selected by default, and selecting it by
     hand is the only way left when the clipboard is unavailable. */
  user-select: text;
`;

// When the clipboard refuses: "Select it to copy" in a small white pill
// above the button, out of the flow, so nothing on the page moves; white,
// never the accent, as a copy that did not work must not wear the colour
// this site uses for passing. Kept mounted and toggled, so it fades both
// ways; hidden it is out of the way of the keyboard and screen readers,
// which hear the live region instead. A copy that worked turns the button
// itself Wasabi since 2026-12-02 (CopyAction); until then this pill said
// "Copied" too, in the accent.
// How long the "Copied" bar runs once the address is copied; the copy
// button's own timer ends its copied state as it does.
export const copiedFor = 1600;

// The bar rises into the button from its bottom edge, holds, and leaves
// through its top.
const stampRun = keyframes`
  0% {
    transform: translateY(101%);
    animation-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  16% {
    transform: translateY(0);
  }
  84% {
    transform: translateY(0);
    animation-timing-function: ease-in;
  }
  100% {
    transform: translateY(-101%);
  }
`;

// "✓ Copied" in the dark ink on Wasabi (15:1), over the whole button for a
// moment (the user's pick from a mock-up of proposals, "proposal 6",
// 2026-12-02). For a day it gave way to the button itself turning Wasabi
// with a tick, the address readable, as an accessibility pass had it cover
// nothing, until the user asked for the bar back (2026-12-03): someone who
// has just copied the address has no need to read it in the next 1.6 s.
// Decorative: the live region tells screen readers. At once, without the
// slide, with reduced motion.
export const Stamp = styled.span`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  /* The button's own fill and words, not Wasabi on the dark ink as it was
     until 2026-12-16: the bar is there to cover the address while the
     words travel over it, and the user asked that nothing but the words
     appear. */
  color: ${({ theme }) => theme.colors.brand.onAccent};
  background: ${({ theme }) => theme.colors.brand.accent};
  transform: translateY(101%);
  pointer-events: none;

  /* The word drawn rather than written in the page: as text it counted as
     the button's visible words, which its name ("Copy my email address,
     …") doesn't hold, and axe's Label in Name check failed it (CI,
     2026-12-03). No alternative text, as the live region speaks. */
  &::after {
    content: "Copied";
    content: "Copied" / "";
  }

  [data-copied] > & {
    animation: ${stampRun} ${copiedFor}ms both;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-copied] > & {
      animation: none;
      transform: none;
    }
  }
`;

export const FailedNote = styled.span<{ $shown: boolean }>`
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  padding: 4px 12px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.brand.onLight};
  background: ${({ theme }) => theme.colors.brand.text};
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
  opacity: ${({ $shown }) => ($shown ? 1 : 0)};
  visibility: ${({ $shown }) => ($shown ? "visible" : "hidden")};
  transform: translate(-50%, ${({ $shown }) => ($shown ? "0" : "4px")});
  transition:
    opacity 0.15s ease-out,
    transform 0.15s ease-out,
    visibility 0.15s;

  /* The little tail pointing down at the button. */
  &::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    width: 0;
    height: 0;
    border: 5px solid transparent;
    border-top-color: ${({ theme }) => theme.colors.brand.text};
    transform: translateX(-50%);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: translate(-50%, 0);
  }
`;

// The button and its tooltip: the note is positioned against this.
export const ActionRow = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    display: flex;
    width: fit-content;
    margin-left: auto;
    margin-right: auto;
  }
`;

// Tells a screen reader the copy worked; sighted visitors see the button's
// own label change instead, so this stays off screen.
export const CopyStatus = styled.span`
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

// GitHub and LinkedIn, then the theme switch, all small squares alike. A
// thin line sets the switch apart, since it changes the page while the two
// links leave it. **They lead the last row since 2026-12-17** (the user,
// after terraquest.co.uk), so they stand where the © line used to, in the
// corner the Wasabi circle is drawn from, which is why their fill is opaque
// (`brand.quiet` in `theme.ts`): a see-through one let the green through
// and left the muted icons on it unreadable.
export const Tools = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const Divider = styled.span`
  width: 1px;
  height: 20px;
  background: ${({ theme }) => theme.colors.brand.line};
`;

// The last row: the icons on the left, the © line between them and the
// scroll-up button, which keeps the bottom-right corner (the user,
// 2026-12-17, after terraquest.co.uk's sub-footer, laid out exactly this
// way: links, copyright, a round button at the right-hand end). The © line
// and the icons had the other two corners until that day.
//
// On a phone the © line drops under the row and takes a line of its own,
// centred on it, while the icons and the button keep the line above it, at
// its two ends. The row wraps rather than being laid out again, so the only
// thing that changes with the screen is which line the © line is on.
export const Bottom = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-top: 40px;
  padding: 20px 0 28px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.brand.muted};

  /* **The © line is one colour throughout since 2026-12-17** (the user:
     "text niech ma zawsze ten sam color"). From 2026-12-01 its letters were
     painted with the Wasabi circle's own shape (background-clip: text over
     a radial gradient drawn from the footer's corner, with a 100vw fallback
     for Safari before 16, which has no container units), so that they read
     dark where the circle lay behind them; the line has left that corner
     for the middle of the row, and the circle is drawn clear of it on a
     phone, so nothing is left for the gradient to do. */
  p {
    margin: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 28px;
    row-gap: 20px;

    /* The icons and the button keep the one line, at both its ends, and the
       © line takes the next one whole and centred on it (the user,
       2026-12-17: the links and the theme button level with the arrow at
       every width, the © line underneath them and centred). It is last by
       its order alone, so the row still reads icons, copyright, button in
       the page itself. */
    p {
      order: 1;
      flex-basis: 100%;
      text-align: center;
    }
  }
`;

// The scroll-up button at the row's right-hand end, after the reference's
// own (the user, 2026-12-17): a round disc a step over the footer with a
// thin ring and a white chevron, no label and no shadow. **It is in the
// flow, as the reference's is, not fixed to the window**, and it is the
// page's only way back to the top since that day, when the user had the
// fixed button that floated on the right taken off the page ("usun ten
// gorny arrow button"), so it carries none of that button's progress
// ring.
// The arrow goes up and out of the disc, and comes back into it from
// under its bottom edge: one pass, each time the pointer arrives. It is
// clipped by the disc, so the step from the top to the bottom happens
// where nothing can be seen, and the two legs have their own easing, out
// of the disc gathering speed and back into it slowing down, so the pass
// reads as one movement rather than two.
const arrowUp = keyframes`
  0% {
    transform: translateY(0);
    animation-timing-function: cubic-bezier(0.4, 0, 1, 1);
  }
  48% {
    transform: translateY(-210%);
  }
  52% {
    transform: translateY(210%);
    animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
  }
  100% {
    transform: translateY(0);
  }
`;

export const ScrollUpLink = styled.a`
  display: grid;
  place-items: center;
  flex: none;
  /* The arrow is clipped to the disc while it leaves and returns. */
  overflow: hidden;
  width: ${scrollUpSize}px;
  height: ${scrollUpSize}px;
  color: ${({ theme }) => theme.colors.brand.text};
  background: ${({ theme }) => theme.colors.brand.quiet};
  border: 1px solid ${({ theme }) => theme.colors.brand.quietBorder};
  border-radius: 50%;
  /* **At rest it is the quiet disc beside the icons; the pointer is what
     changes it** (the user, 2026-12-17, after the reference's own button
     turned out to answer a pointer with nothing at all): the disc lifts a
     step off the footer and its ring takes the squares' hover edge, over
     the 0.3 s the footer's other controls take, and the arrow goes up out
     of it and back in from below, once (arrowUp above), the way the page is
     about to go. **No Wasabi here** (his word the same day, after a fill
     in the accent was tried): the lift is the white at 22% that the
     navigation's rows take on a flat dark block, so the disc only grows a
     little lighter and the arrow stays white. The keyboard gets both, so
     what a pointer shows is not kept from it. */
  transition:
    background-color 0.3s ease-in,
    border-color 0.3s ease-in;

  &:hover,
  &:focus-visible {
    background: ${({ theme }) => theme.colors.brand.row};
    border-color: ${({ theme }) => theme.colors.brand.photo};
  }

  /* One pass an arrival, never a loop: the count is the default 1, and
     nothing but the pointer leaving and coming back can start it again. */
  &:hover svg,
  &:focus-visible svg {
    animation: ${arrowUp} 0.45s both;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover svg,
    &:focus-visible svg {
      animation: none;
    }
  }
`;

export const ScrollUpIcon = styled.svg`
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
`;
