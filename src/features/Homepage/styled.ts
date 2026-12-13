import styled from "styled-components";
import { contentColumn } from "../../core/App/contentColumn";

// The sections, in the content column. Its padding at the foot is the room
// over the footer: the homepage ends on Skills since 2026-12-13, when
// References took a page of its own, and the band under it used to give
// that room (a section's 40px above the band, then the band itself). With
// the band gone the last row of tags, "Languages", stood right on the
// footer's wave (the user, 2026-12-13), so the page gives the room itself,
// the same as every other page's `Body` (features/Page/styled.ts).
export const Container = styled.div`
  ${contentColumn}
  min-height: 100vh;
  padding-bottom: ${({ theme }) => theme.layout.section.desktop * 2}px;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-bottom: ${({ theme }) => theme.layout.section.mobile * 2}px;
  }
`;

// Hidden until a keyboard user tabs to it.
export const SkipLink = styled.a`
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 20;
  padding: 10px 16px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.onPrimary};
  background: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
  transform: translateY(-200%);

  &:focus {
    transform: none;
  }
`;
