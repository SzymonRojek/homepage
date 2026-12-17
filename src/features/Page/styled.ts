import styled from "styled-components";
import { contentColumn, heroIndent } from "../../core/App/contentColumn";
import { bigLine, sectionOpening } from "../Homepage/Section";
import { heroGrid } from "../Homepage/MainHeader/grid";
import { decoding } from "../../common/decoding";

// The shell every page of the site but the homepage wears: the homepage's
// header and footer round an opening band in the hero's style (its grid and
// its wave) and a body on the page's colour. It lived in
// features/ThisSite/styled.ts until 2026-12-13, when the references became a
// page of their own and two features needed the same shell: a page that
// looks like the others by construction, not by being kept in step.

// The band is dark in both themes since 2026-12-17, at the user's word
// ("w test strategy hero niech zawsze ma ciemny bgc"), so the page opens
// the same way whichever theme the visitor is in - as the homepage's hero
// and the references page already did, both being photographs under a Plum
// Noir veil. Its words are a dark block's: white, with Wasabi for the
// small line over the heading (Eyebrow) and for marked words, and the top
// bar above it stands bare in the same white (TopBar onDark). `heroBand`
// is that one colour in both themes now; it was the light plum band until
// then.
export const Intro = styled.section`
  padding-top: ${({ theme }) => 40 + theme.layout.topBar.desktop}px;
  color: ${({ theme }) => theme.colors.brand.text};
  background-color: ${({ theme }) => theme.colors.heroBand};
  ${heroGrid("bottom")}

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-top: ${({ theme }) => 40 + theme.layout.topBar.mobile}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-top: ${({ theme }) => 28 + theme.layout.topBar.mobile}px;
  }
`;

// The words are set in from the page's own column from 992px up, as the
// homepage's hero and the references page's band are (the user, 2026-12-15:
// the strategy's pages are to read like the home hero on larger screens).
// The indent is theirs, `heroIndent` from one place, so the three bands
// cannot drift apart; below 992px there is none, where the band is narrow
// and the words already reach across it.
export const IntroInner = styled.div`
  ${contentColumn}
  padding-bottom: 56px;
  padding-left: calc(
    ${({ theme }) => theme.layout.gutter.desktop}px + ${heroIndent}
  );

  @media (max-width: ${({ theme }) =>
      theme.breakpoints.tabletHorizontalMax}px) {
    padding-left: calc(
      ${({ theme }) => theme.layout.gutter.tablet}px + ${heroIndent}
    );
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-bottom: 40px;
    padding-left: ${({ theme }) => theme.layout.gutter.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-left: ${({ theme }) => theme.layout.gutter.mobile}px;
  }
`;

// The small line over the heading, as the hero's: spaced capitals in the
// accent, by CSS, so screen readers read the words.
export const Eyebrow = styled.p`
  /* It decodes into place as the page opens, as the hero's line does
     (useDecode; the user, 2026-12-15). Wasabi, the accent of every dark
     block in both themes, since the band became one on 2026-12-17: the
     light theme's olive is 2.97:1 on it. */
  --ink: ${({ theme }) => theme.colors.brand.accent};
  ${decoding}
  margin: 0 0 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.12em;
  text-transform: uppercase;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-bottom: 12px;
    font-size: 13px;
  }
`;

// The band is dark in both themes since 2026-12-17, so the heading takes
// the dark block's white: bigLine, which every big line on the site wears,
// sets the heading ink itself, and inheriting the band's colour is not
// enough to undo it.
export const Title = styled.h1`
  ${bigLine}
  text-wrap: balance;
  color: ${({ theme }) => theme.colors.brand.text};
`;

export const Lead = styled.p`
  /* One short sentence since 2026-12-15, so it is balanced into even lines
     rather than left with a word or two on its second, as the references
     band's lead is. The measure still caps a longer one. */
  max-width: 60ch;
  text-wrap: balance;
  margin: 24px 0 0;
  font-size: 20px;
  line-height: 1.6;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-top: 16px;
    font-size: 17px;
  }
`;

// The page's content, on the page's colour, opening a section's space under
// the wave. $flush turns that padding off, for a body whose first child
// brings the page's own rhythm with it: a <Section>, which carries the
// section margin and opening (72px on desktops) itself. Without it the two
// stacked, and the strategy hub's card sat 144px under the wave, which the
// user saw on 2026-12-13.
export const Body = styled.div<{ $flush?: boolean }>`
  ${contentColumn}
  padding-top: ${({ theme, $flush }) =>
    $flush ? 0 : theme.layout.section.desktop + sectionOpening.desktop}px;
  padding-bottom: ${({ theme }) => theme.layout.section.desktop * 2}px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-top: ${({ theme, $flush }) =>
      $flush ? 0 : theme.layout.section.desktop + sectionOpening.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-top: ${({ theme, $flush }) =>
      $flush ? 0 : theme.layout.section.mobile + sectionOpening.mobile}px;
    padding-bottom: ${({ theme }) => theme.layout.section.mobile * 2}px;
  }
`;
