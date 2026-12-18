import styled, { css } from "styled-components";
import { Chips } from "../Section";

export type Accent = "qa" | "automation" | "dev" | "learning";

// Four short lists of plain text: testing, automation, programming and
// learning. Two by two on tablets, one column on phones.
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 32px;

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px 40px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
`;

export const Group = styled.div``;

// What I'm learning on a soft card with a thin border on the page's colour
// (lavender on white, a band's colour in the dark theme), so it reads apart
// from what I can already do, and ISTQB stands out.
export const LearningGroup = styled.div`
  padding: 24px 24px 10px;
  background: ${({ theme }) => theme.colors.secondaryHover};
  border: 1px solid ${({ theme }) => theme.colors.headerLine};
  border-radius: ${({ theme }) => theme.borderRadius};

  li:last-child {
    border-bottom: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 18px 18px 6px;
  }
`;

// Each list's name in the headings' ink, after a small square of its
// colour: mint for testing, orange for programming, half and half for
// automation, which is both, and the brand blue for learning. The bright
// colours cannot be read as words on a light page, so they mark the name
// instead of colouring it.
export const GroupTitle = styled.h3<{ $accent: Accent }>`
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.33;
  color: ${({ theme }) => theme.colors.textPrimary};

  &::before {
    content: "";
    flex: none;
    width: 14px;
    height: 14px;
    border-radius: 4px;
    ${({ $accent, theme }) => css`
      background: ${
        $accent === "qa"
          ? theme.colors.qa.block
          : $accent === "dev"
            ? theme.colors.dev.block
            : $accent === "learning"
              ? theme.colors.brand.photo
              : `linear-gradient(90deg, ${theme.colors.qa.block} 50%, ${theme.colors.dev.block} 50%)`
      };
    `}
  }
`;

export const SkillList = styled.ul`
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
`;

export const Skill = styled.li`
  padding: 12px 0;
  font-size: 16px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.textPrimary};
  border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};

  &:first-child {
    border-top: 1px solid ${({ theme }) => theme.colors.headerLine};
  }
`;

// Under a course: when and where, or how far along I am.
export const Course = styled.span`
  display: block;
  margin-top: 2px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.muted};
`;

// The course I'm preparing for: black on the orange accent (9.6:1).
export const NextTag = styled.span`
  display: inline-block;
  margin-left: 8px;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
  vertical-align: 1px;
  color: ${({ theme }) => theme.colors.brand.onPop};
  background: ${({ theme }) => theme.colors.brand.pop};
  border-radius: 12px;
`;

// Under the four lists: the test types, the tools and the languages, each a
// name and its items as small rounded tags, as on the reference page (the
// words a recruiter searches for, easy to pick out). They were three lines
// of plain text, the items parted by dots, until 2026-11-29.
export const Facts = styled.div`
  display: grid;
  gap: 20px;
  margin-top: 48px;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    gap: 16px;
    margin-top: 32px;
  }
`;

// The name column is 190px since 2026-12-18, when "Test types" became
// "Test scope & types": at 18px semibold that name measures 172px in
// Poppins, so in the 130px column it stood on two lines while "Tools" and
// "Languages" kept one. 190px holds it on one line with room for the 4%
// that CI's fallback font runs wider than Poppins, so the row cannot
// re-wrap when the real font arrives, and the chips keep 486px at 768px,
// more than the widest of them needs.
export const FactRow = styled.div`
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr);
  gap: 8px 24px;
  align-items: baseline;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const FactName = styled.h3`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.33;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const FactList = styled(Chips)``;
