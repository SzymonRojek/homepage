import styled from "styled-components";
import SunSvg from "./sun.svg?react";
import MoonSvg from "./moon.svg?react";

// A small square button in the style of the menu button: the icon shows the
// theme a press switches to (a moon in light, a sun in dark). Under the
// pointer it takes the footer's copy button's edge, the brand blue, and a
// white icon, as the link squares beside it do.
export const Button = styled.button`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: ${({ theme }) => theme.colors.brand.muted};
  background: ${({ theme }) => theme.colors.brand.quiet};
  border: 1px solid ${({ theme }) => theme.colors.brand.quietBorder};
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
  cursor: pointer;
  transition:
    color 0.3s ease-in,
    border-color 0.3s ease-in;

  &:hover {
    color: ${({ theme }) => theme.colors.brand.text};
    border-color: ${({ theme }) => theme.colors.brand.photo};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const SunIcon = styled(SunSvg)`
  width: 16px;
  height: 16px;
`;

export const MoonIcon = styled(MoonSvg)`
  width: 16px;
  height: 16px;
`;
