import styled from "styled-components";

// A few numbers, large, with what they count under each: in a row, wrapping
// in a narrow card. In the featured card's accent on it (the olive in the
// light theme, Wasabi in the dark), and its words on the testing card.
export const List = styled.ul<{ $featured: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: 16px 40px;
  margin: 24px 0 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    flex-direction: column;
  }

  strong {
    position: relative;
    font-variant-numeric: tabular-nums;
    font-family: ${({ theme }) => theme.fontDisplay};
    font-size: 48px;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.01em;
    color: ${({ theme, $featured }) =>
      $featured ? theme.colors.featured.accent : theme.colors.qa.onBlock};
  }

  span {
    margin-top: 2px;
    font-size: 16px;
    color: ${({ theme, $featured }) =>
      $featured ? theme.colors.featured.text : theme.colors.qa.onBlock};
  }

  /* While counting, the number on screen is drawn over the real one, which
     keeps its place (so nothing moves) and stays in the page for screen
     readers; the drawn one is hidden from them. */
  strong[data-shown] {
    color: transparent;
  }

  strong[data-shown]::after {
    content: attr(data-shown);
    content: attr(data-shown) / "";
    position: absolute;
    top: 0;
    left: 0;
    color: ${({ theme, $featured }) =>
      $featured ? theme.colors.featured.accent : theme.colors.qa.onBlock};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    gap: 12px 20px;

    strong {
      font-size: 36px;
    }
  }
`;
