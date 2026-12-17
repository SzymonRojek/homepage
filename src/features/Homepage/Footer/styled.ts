import styled, { keyframes } from "styled-components";
import { cursor } from "../../../common/useTypewriter";
import { contentColumn } from "../../../core/App/contentColumn";
import { Wave as WaveStrip, waveHeight } from "../Wave";

// The background circle's radius at each width: a quarter of it shows.
const circle = { desktop: 170, laptop: 160, tablet: 130, mobile: 100 };

// How far the © line's box sits above the footer's bottom: the row's 28px
// padding, and half of what the 32px icons beside it are taller than its
// 22.4px line. Its letters' dark part is drawn from the footer's corner.
const copyrightLift = 28 + (32 - 14 * 1.6) / 2;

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
     moves nothing and nothing moves for it (the user, 2026-12-01). It may
     lie behind "© 2026. All rights reserved.", whose letters turn dark
     where it does (see Bottom). --margin is the content's left margin,
     measured from the footer's own width (it is a container), so the © line
     knows how far the corner is. Safari before 16 has no container units:
     there it is measured from the window's width (100vw), which a Mac's
     overlay scrollbar leaves the same; without the fallback the © line's
     letters lost their colour there and vanished. */
  container-type: inline-size;
  --margin: max(
    ${({ theme }) => theme.layout.gutter.desktop}px,
    (100vw - ${({ theme }) => theme.layout.maxWidth}px) / 2
  );
  --circle: ${circle.desktop}px;

  @supports (width: 1cqw) {
    --margin: max(
      ${({ theme }) => theme.layout.gutter.desktop}px,
      (100cqw - ${({ theme }) => theme.layout.maxWidth}px) / 2
    );
  }
  background-image: radial-gradient(
    circle var(--circle) at 0 100%,
    ${({ theme }) => theme.colors.brand.accent} calc(var(--circle) - 0.5px),
    transparent var(--circle)
  );
  background-repeat: no-repeat;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    --margin: ${({ theme }) => theme.layout.gutter.tablet}px;
    --circle: ${circle.laptop}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    --circle: ${circle.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    --margin: ${({ theme }) => theme.layout.gutter.mobile}px;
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
// under it. The back-to-top button rests above the footer's top edge, and
// so above the wave.
export const Wave = styled(WaveStrip)`
  position: absolute;
  top: 0;
  left: 0;
`;

export const Inner = styled.div`
  ${contentColumn}
  position: relative;
`;

// The thanks on the left, the note on the right; one column on tablets and
// phones.
export const Letter = styled.section`
  display: grid;
  grid-template-columns: 0.8fr 1.2fr;
  gap: 56px;
  align-items: start;
  padding-top: calc(
    ${({ theme }) => theme.layout.section.desktop}px + ${waveHeight}
  );

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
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

  /* "that users can trust" on one line, so the line breaks before "that"
     and never inside the ending (the user, 2026-12-02). */
  span {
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

  /* Narrower column on small laptops and landscape tablets, before the
     footer goes to one column. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    font-size: 32px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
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
// **It is filled like "Let’s talk" since 2026-12-16** (the user): the same
// `brand.pop` as the header's call to action — the olive with white words
// in the light theme, Wasabi with the dark page's ink in the dark one — so
// the page's two buttons are one button in two places. **And it answers to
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
  color: ${({ theme }) => theme.colors.brand.onPop};
  background: ${({ theme }) => theme.colors.brand.pop};
  border: 2px solid ${({ theme }) => theme.colors.brand.pop};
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

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    display: flex;
    width: fit-content;
    margin-left: auto;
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
  color: ${({ theme }) => theme.colors.brand.onPop};
  background: ${({ theme }) => theme.colors.brand.pop};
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

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    display: flex;
    width: fit-content;
    margin-left: auto;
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

// The last line: copyright on the left, GitHub, LinkedIn and the theme
// switch on the right.
export const Bottom = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-top: 40px;
  padding: 20px 0 28px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.brand.muted};

  p {
    margin: 0;
  }

  /* Where the background circle lies behind the © line, its letters are the
     dark of the dark page on Wasabi (15:1); elsewhere the line's muted
     colour. The letters are painted with the circle's shape, drawn from
     the footer's corner: --margin to the left, the line's lift below. */
  @supports (background-clip: text) or (-webkit-background-clip: text) {
    p {
      color: transparent;
      background-image: radial-gradient(
        circle var(--circle) at calc(-1 * var(--margin))
          calc(100% + ${copyrightLift}px),
        ${({ theme }) => theme.colors.brand.onAccent}
          calc(var(--circle) - 0.5px),
        ${({ theme }) => theme.colors.brand.muted} var(--circle)
      );
      -webkit-background-clip: text;
      background-clip: text;
    }
  }

  /* Forced colours drop backgrounds, which would leave the letters clear. */
  @media (forced-colors: active) {
    p {
      color: CanvasText;
      background: none;
    }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 28px;
  }
`;

// GitHub and LinkedIn, then the theme switch, all small squares alike. A thin
// line sets the switch apart, since it changes the page while the two links
// leave it.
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
