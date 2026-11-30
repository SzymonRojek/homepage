import styled from "styled-components";
import { BigLine } from "../Section";

// The section's big line, with room under it before the job's rule.
export const Headline = styled(BigLine)`
  margin-bottom: 32px;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-bottom: 24px;
  }
`;

// One job a row, like a CV: when and where on the left, the role and what I
// do on the right. No card, a thin rule between jobs.
export const Job = styled.article`
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 48px;

  & + & {
    margin-top: 28px;
    padding-top: 24px;
    border-top: 1px solid ${({ theme }) => theme.colors.headerLine};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    grid-template-columns: 1fr;
    gap: 16px;
  }
`;

// When and where. On phones the period moves to the right of the company,
// on the same line; the HTML keeps it first, so it is still read first.
export const Meta = styled.div`
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    display: grid;
    grid-template-columns: 1fr auto;
    column-gap: 16px;
    align-items: baseline;

    & > :nth-child(1) {
      grid-column: 2;
      grid-row: 1;
      white-space: nowrap;
      font-size: 14px;
      padding: 0 12px;
    }

    & > :nth-child(2) {
      grid-column: 1;
      grid-row: 1;
      margin-top: 0;
    }

    & > :nth-child(3) {
      grid-column: 1 / -1;
    }
  }
`;

// The period as a small rounded label, as the reference page labels its
// headings: the card colour on the band, with quiet words.
export const Period = styled.p`
  width: fit-content;
  margin: 0;
  padding: 0 16px;
  font-size: 16px;
  line-height: 1.75;
  color: ${({ theme }) => theme.colors.muted};
  background: ${({ theme }) => theme.colors.boxBackground};
  border-radius: 12px;
`;

export const Company = styled.p`
  margin: 8px 0 0;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: 24px;
  font-weight: 600;
  line-height: 1.33;
  color: ${({ theme }) => theme.colors.textPrimary};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 18px;
  }
`;

export const Details = styled.p`
  margin: 4px 0 0;
  font-size: 16px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.muted};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 14px;
  }
`;

export const Role = styled.h3`
  margin: 0;
  font-size: 32px;
  font-weight: 600;
  line-height: 1.25;
  color: ${({ theme }) => theme.colors.textPrimary};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 24px;
  }
`;

export const Points = styled.ul`
  margin: 16px 0 0;
  padding: 0;
  list-style: none;

  li {
    position: relative;
    padding: 7px 0 7px 28px;
    font-size: 18px;
    line-height: 1.6;
  }

  /* A small orange dot instead of a bullet, level with the first line. */
  li::before {
    content: "";
    position: absolute;
    top: 16px;
    left: 0;
    width: 10px;
    height: 10px;
    background: ${({ theme }) => theme.colors.brand.pop};
    border-radius: 50%;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    li {
      font-size: 16px;
    }

    li::before {
      top: 15px;
    }
  }
`;
