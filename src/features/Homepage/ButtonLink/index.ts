import styled, { css } from "styled-components";
import Envelope from "./envelope.svg?react";

const buttonStyles = css`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 17px;
  line-height: 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.onPrimary};
  text-decoration: none;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
  background: ${({ theme }) => theme.colors.primary};
  transition: background 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.primaryHover};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 10px 18px;
    font-size: 16px;
  }
`;

export const ButtonLink = styled.a`
  ${buttonStyles}
`;

// The same look for an action that stays on the page, e.g. opening a section.
export const Button = styled.button`
  ${buttonStyles}
  font-family: inherit;
  cursor: pointer;
`;

// The quiet look of a secondary action (Demo, Code, closing the technical
// details): the card colour with a thin border. On hover the fill takes the
// page's tone and the border darkens, a clear step like the main buttons'.
export const secondaryButton = css`
  color: ${({ theme }) => theme.colors.textPrimary};
  background: ${({ theme }) => theme.colors.boxBackground};
  border: 1px solid ${({ theme }) => theme.colors.headerLine};
  transition:
    background-color 0.2s,
    border-color 0.2s;

  &:hover {
    background: ${({ theme }) => theme.colors.secondaryHover};
    border-color: ${({ theme }) => theme.colors.textPrimary};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const SecondaryButtonLink = styled(ButtonLink)`
  padding: 11px 23px;
  ${secondaryButton}

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 9px 17px;
  }
`;

// The one call to action's look, after the reference page's accent button
// (findfusion.org.uk): orange with black words (9.6:1) and an edge of the
// same orange; under the pointer it turns the headings' navy with white
// words (16.6:1) in the light theme, and white with black words in the dark
// one, where navy would vanish (colors.ctaHover), all of it fading over
// 0.3 s, as the reference's does ("all 0.3s ease-in"). The header's
// "Let’s talk" wears it. The edge is 2px,
// so a button keeps its size: its padding is 2px less than a plain
// button's.
export const popButton = css`
  color: ${({ theme }) => theme.colors.brand.onPop};
  background: ${({ theme }) => theme.colors.brand.pop};
  border: 2px solid ${({ theme }) => theme.colors.brand.pop};
  transition:
    background-color 0.3s ease-in,
    color 0.3s ease-in,
    border-color 0.3s ease-in;

  &:hover {
    color: ${({ theme }) => theme.colors.ctaHover.text};
    background: ${({ theme }) => theme.colors.ctaHover.background};
    border-color: ${({ theme }) => theme.colors.ctaHover.background};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const EnvelopeIcon = styled(Envelope)`
  width: 18px;
  height: 18px;
  flex-shrink: 0;
`;
