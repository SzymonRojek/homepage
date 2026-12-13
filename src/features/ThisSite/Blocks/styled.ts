import styled from "styled-components";

export const Text = styled.p`
  margin: 0;
  font-size: 18px;
  line-height: 1.7;

  & + & {
    margin-top: 16px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 16px;
    line-height: 1.6;
  }
`;

export const List = styled.ul`
  margin: 16px 0 0;
  padding-left: 22px;
  font-size: 18px;
  line-height: 1.7;

  li + li {
    margin-top: 8px;
  }

  li::marker {
    color: ${({ theme }) => theme.colors.qa.accent};
  }

  &:first-child {
    margin-top: 0;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 16px;
    line-height: 1.6;
  }
`;

// A file name, a command or a tag, in the system's monospace on a band's
// tone. A long path may break anywhere, so it never widens a table.
export const Code = styled.code`
  padding: 0 4px;
  font-family: ${({ theme }) => theme.fontMono};
  font-size: 0.88em;
  overflow-wrap: anywhere;
  background: ${({ theme }) => theme.colors.secondaryHover};
  border-radius: 4px;
`;

// The full width of the text, rows parted by hairlines, the column names in
// small capitals in the accent, as the case study's decisions table.
export const Table = styled.table`
  width: 100%;
  margin-top: 16px;
  border-collapse: collapse;
  font-size: 16px;
  line-height: 1.5;

  &:first-child {
    margin-top: 0;
  }

  th,
  td {
    padding: 12px 12px 12px 0;
    text-align: left;
    vertical-align: top;
    border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};
  }

  th:last-child,
  td:last-child {
    padding-right: 0;
  }

  thead th {
    font-size: 13px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.primary};
  }

  tbody th {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  /* On phones each row becomes a stacked card instead of a wide row. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 15px;

    thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }

    tr,
    th,
    td {
      display: block;
    }

    tbody th {
      padding: 16px 0 4px;
      border: none;
    }

    td {
      padding: 4px 0;
      border: none;
    }

    td::before {
      content: attr(data-label) ": ";
      font-weight: 700;
      color: ${({ theme }) => theme.colors.primary};
    }

    tr {
      padding-bottom: 12px;
      border-bottom: 1px solid ${({ theme }) => theme.colors.headerLine};
    }
  }
`;
