import type { ComponentType, SVGProps } from "react";
import styled from "styled-components";

export const List = styled.ul`
  display: flex;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Item = styled.li``;

// Small squares like the theme switch beside them, with the icon in the
// muted colour of the © line beside them, so they stay quiet until hovered.
// Under the pointer they take the copy button's edge, the brand blue (3.6:1
// against the footer), and a white icon, fading over 0.3 s as it does (the
// user, 2026-11-30; mint until then).
export const Link = styled.a`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  color: ${({ theme }) => theme.colors.brand.muted};
  background: ${({ theme }) => theme.colors.brand.quiet};
  border: 1px solid ${({ theme }) => theme.colors.brand.quietBorder};
  border-radius: ${({ theme }) => theme.borderRadiusSmall};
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

export const styleIcon = (
  Icon: ComponentType<SVGProps<SVGSVGElement>>,
) => styled(Icon)`
  width: 16px;
  height: 16px;
`;
