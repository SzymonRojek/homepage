import styled from "styled-components";
import { BandSection } from "../Section";
import { StoryTitle } from "../HowITest/styled";

// The second section since 2026-11-27, under How I test: white in the light
// theme, the deep brand green in the dark one. It follows a band, so
// ".section-band + &" already closes the gap and the two meet edge to edge.
// Its colours come from theme.colors.ai.
export const Block = styled(BandSection)`
  color: ${({ theme }) => theme.colors.ai.text};
`;

// The section's big line, as "Beyond the obvious bugs" opens How I test.
export const Heading = styled(StoryTitle)`
  max-width: 13em;
  color: ${({ theme }) => theme.colors.ai.text};

  /* "mine" on a block of mint with navy letters, like "green" in the hero:
     the brand blue of the other big lines' marked words would vanish on
     this band. */
  em {
    display: inline-block;
    padding: 0 0.2em;
    color: ${({ theme }) => theme.colors.ai.onAccent};
    background: ${({ theme }) => theme.colors.ai.accent};
    border-radius: 0.14em;
  }

  /* StoryTitle is an h3 and takes the display face from the global h1-h4
     rule; this one renders as a <p>, so it has to ask for it. Without this
     it fell back to the body face, rewrapped when the real font arrived
     and shifted the page by 0.053 (e2e/fonts.spec.ts, 2026-10-20, with the
     fonts of that time; one family serves both now, and the rule stays in
     case they part again). */
  font-family: ${({ theme }) => theme.fontDisplay};

  /* StoryTitle sizes itself from 100cqi on phones, but that needs a
     container-type ancestor, which How I test has (Story) and this section
     does not: cqi then resolved against the viewport (390px) rather than the
     column (358px), so the line came out ~2px too wide, wrapped in the real
     font and not in the fallback, and the page moved by 0.055
     (e2e/fonts.spec.ts, 2026-10-20). The column, explicitly: the gutters are
     16px a side. Anything up to 12.3em fits on one line at this divisor;
     the line is 11.62em in Poppins Semibold (from the font's advance
     widths, 2026-11-29) and the block's padding adds 0.4em. Work it out
     again whenever the line or the font changes, and let e2e/fonts.spec.ts
     confirm it. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: min(32px, calc((100vw - 32px) / 12.5));
  }
`;

// The two columns, as a real table: what the tool does against what I do.
// No ticked points and no stage dividers, so it reads nothing like How I
// test above it. The agent's side is plain white text on the band, small;
// mine is a card, larger, so the weight sits on my side without a word
// being spent on it.
export const Columns = styled.table`
  width: 100%;
  margin-top: 48px;
  border-collapse: collapse;
  text-align: left;

  th,
  td {
    padding: 0 0 20px;
    vertical-align: middle;
  }

  th {
    padding-bottom: 12px;
  }

  /* No rules between the rows and none down the middle: the user asked on
     2026-10-19 for the grey lines to go, so the pairs are held apart by
     space alone and only my side stands out, as a card. */
  tbody tr:last-child td {
    padding-bottom: 0;
  }

  /* The two columns are deliberately unequal: the agent's is narrow and
     small, mine is wide and larger, on a card. The asymmetry is the
     section's point, so the design makes it. */
  th:first-child,
  td:first-child {
    width: 36%;
    padding-right: 32px;
  }

  th:last-child,
  td:last-child {
    width: 64%;
    padding-left: 8px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    th:last-child,
    td:last-child {
      padding-left: 0;
    }

    th:first-child,
    td:first-child {
      padding-right: 24px;
    }
  }

  /* On phones and small tablets the pairs stack: each row is one block, and
     each cell carries its column's name above it, since the headings at the
     top are then too far away to connect. */
  @media (max-width: ${({ theme }) => theme.breakpoints.tabletVerticalMax}px) {
    display: block;
    margin-top: 36px;

    /* Off screen, not display: none. Stacking needs display: block, which
       would strip the table's semantics, so the cells carry explicit ARIA
       roles and the column names must stay in the accessibility tree for
       screen readers to pair them with. Sighted visitors get the name above
       each cell instead (td::before below). */
    thead {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    tbody,
    tbody tr {
      display: block;
    }

    tbody tr {
      padding: 0 0 32px;
    }

    tbody tr:last-child {
      padding-bottom: 0;
    }

    td,
    td:first-child,
    td:last-child {
      display: block;
      width: auto;
      padding: 0;
    }

    td + td {
      margin-top: 14px;
    }

    td::before {
      content: attr(data-column);
      display: block;
      margin-bottom: 6px;
      font-size: 14px;
      font-weight: 600;
      /* White: mint is only 3.5:1 on the light theme's blue band. */
      color: ${({ theme }) => theme.colors.ai.text};
    }
  }
`;

// The column headings: small and semibold, in the band's white (mint is
// only 3.5:1 on the light theme's blue band).
export const ColumnName = styled.th`
  font-size: 14px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ai.text};
`;

// What the tool does: small, straight on the band, so the eye passes over
// it to the card beside it. White at full strength: nothing muted passes on
// the light theme's blue band.
export const AgentCell = styled.td`
  font-size: 16px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.ai.body};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 15px;
  }
`;

// What I do: larger, on a card, the side the eye lands on.
export const MeCell = styled.td`
  font-size: 18px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.ai.cardBody};

  @media (max-width: ${({ theme }) => theme.breakpoints.tabletHorizontalMax}px) {
    font-size: 17px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 16px;
  }
`;

// My side of each pair on a card (white in the light theme, the page's
// dark in the dark one), so my answer reads as the one that counts. It
// replaced a yellow rule down my side on 2026-11-29, with the redesign.
export const MeText = styled.span`
  display: block;
  padding: 24px 28px;
  color: ${({ theme }) => theme.colors.ai.cardBody};
  background: ${({ theme }) => theme.colors.ai.card};
  border-radius: ${({ theme }) => theme.borderRadius};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding: 18px 20px;
  }
`;

// My part in a few words, on a line of its own above my answer, in the
// display face: the four of them are what a visitor who skims takes away.
export const MeLead = styled.strong`
  display: block;
  margin-bottom: 6px;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: 22px;
  font-weight: 600;
  line-height: 1.33;
  color: ${({ theme }) => theme.colors.ai.cardText};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    font-size: 19px;
  }
`;

// The table's caption: read by screen readers, off screen for everyone else
// (the column headings and the section's line already say it on the page).
export const Caption = styled.caption`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;
