import styled from "styled-components";
import { BigLine } from "../Section";
import { decoding } from "../../../common/decoding";

// The small label over the big line (since 2026-12-02): the section's name
// and the job's period, in the system's monospace, spaced capitals in the
// accent, which decode into place once (useDecode).
export const Label = styled.p`
  --ink: ${({ theme }) => theme.colors.qa.accent};
  ${decoding}
  margin: 0 0 14px;
  font-family: ${({ theme }) => theme.fontMono};
  font-size: 14px;
  line-height: 1.5;
  letter-spacing: 0.06em;
  text-transform: uppercase;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    margin-bottom: 10px;
    font-size: 13px;
  }
`;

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

// Where: the company and its sector. The period stood over them as a small
// rounded label until 2026-12-02, when the user had it taken out, as the
// label over the section gives the dates.
export const Meta = styled.div``;

export const Company = styled.p`
  margin: 0;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: 24px;
  font-weight: 600;
  line-height: 1.33;
  color: ${({ theme }) => theme.colors.textPrimary};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 18px;
  }
`;

// Where, under the company's name, in its face and weight, a little
// smaller (since 2026-12-02).
export const Location = styled.p`
  margin: 2px 0 0;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.textPrimary};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 16px;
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
