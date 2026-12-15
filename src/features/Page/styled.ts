import styled from "styled-components";
import { contentColumn } from "../../core/App/contentColumn";
import { bigLine, sectionOpening } from "../Homepage/Section";
import { heroGrid } from "../Homepage/MainHeader/grid";
import { decoding } from "../../common/decoding";

// The shell every page of the site but the homepage wears: the homepage's
// header and footer round an opening band in the hero's style (its grid and
// its wave) and a body on the page's colour. It lived in
// features/ThisSite/styled.ts until 2026-12-13, when the references became a
// page of their own and two features needed the same shell: a page that
// looks like the others by construction, not by being kept in step.

export const Intro = styled.section`
  padding-top: ${({ theme }) => 40 + theme.layout.topBar.desktop}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme.colors.heroBand};
  ${heroGrid("bottom")}

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-top: ${({ theme }) => 40 + theme.layout.topBar.mobile}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-top: ${({ theme }) => 28 + theme.layout.topBar.mobile}px;
  }
`;

export const IntroInner = styled.div`
  ${contentColumn}
  padding-bottom: 56px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    padding-bottom: 40px;
  }
`;

// The small line over the heading, as the hero's: spaced capitals in the
// accent, by CSS, so screen readers read the words.
export const Eyebrow = styled.p`
  /* It decodes into place as the page opens, as the hero's line does
     (useDecode; the user, 2026-12-15). */
  --ink: ${({ theme }) => theme.colors.qa.accent};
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

export const Title = styled.h1`
  ${bigLine}
  text-wrap: balance;
`;

export const Lead = styled.p`
  max-width: 60ch;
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
