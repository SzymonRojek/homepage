import styled from "styled-components";

// The strategy pages' own parts. The shell they share with every other page
// of the site — the opening band, its eyebrow, title and lead, and the body
// — moved to features/Page/styled.ts on 2026-12-13.

// The hub's own parts went with the page on 2026-12-13: its hero line in two
// colours (`Sentence`), the name it clipped for screen readers (`HiddenName`)
// and the space over its list of pages (`HubPages`). They are in git history.

// The list beside the parts, and the parts. Below 992px the list is gone
// and the parts have the column to themselves.
export const Layout = styled.div`
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 64px;
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

// The five pages, the open one marked. It stays in sight beside a long page
// on wide screens, a little under the window's top edge: the header is
// static at the top of the page since 2026-12-16 and has scrolled away by
// the time this one sticks, so it no longer leaves room for it.
//
// Desktops alone since 2026-12-13, at the user's word: up to 991px it stood
// over the page's own text, a second list of the same five links the phone
// menu already holds open under "Test strategy", so a reader met them twice
// before reaching a word of the page. Hidden with CSS, never left out, so
// the build's HTML still carries the links for search engines, and nothing
// here depends on a width the build cannot know.
export const StepNav = styled.nav`
  position: sticky;
  top: 24px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: none;
  }
`;

export const StepNavTitle = styled.p`
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;

  a {
    color: ${({ theme }) => theme.colors.muted};
    text-decoration: none;
    border-radius: ${({ theme }) => theme.borderRadiusSmall};
  }

  a:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

export const StepList = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid ${({ theme }) => theme.colors.headerLine};
`;

// One page: its number in the accent and its title. The open one is in the
// headings' ink with a bar of the accent beside it; the others are muted.
export const StepLink = styled.a`
  display: grid;
  grid-template-columns: 32px 1fr;
  gap: 8px;
  padding: 12px 0 12px 12px;
  font-size: 16px;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.muted};
  text-decoration: none;
  border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};
  box-shadow: inset 3px 0 0 transparent;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }

  &[aria-current="page"] {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.textPrimary};
    box-shadow: inset 3px 0 0 ${({ theme }) => theme.colors.primary};
  }

  /* Forced colours drop a shadow: the open page keeps its weight, and an
     underline says which it is. */
  @media (forced-colors: active) {
    &[aria-current="page"] {
      text-decoration: underline;
    }
  }
`;

export const StepNumber = styled.span`
  font-family: ${({ theme }) => theme.fontMono};
  font-size: 14px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.qa.accent};
`;

export const Article = styled.article`
  max-width: 780px;
  min-width: 0;
`;

export const PartSection = styled.section`
  & + & {
    margin-top: 56px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    & + & {
      margin-top: 40px;
    }
  }
`;

export const PartHeading = styled.h2`
  margin: 0 0 16px;
  font-size: 28px;
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.textPrimary};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 22px;
  }
`;
