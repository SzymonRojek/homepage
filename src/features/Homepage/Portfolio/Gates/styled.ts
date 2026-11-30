import styled, { keyframes } from "styled-components";
import a from "color-alpha";

// The time between two gates, and how long one takes to tick.
const gap = 0.5;
const tickTime = 0.35;

const appear = keyframes`
  from {
    opacity: 0;
    transform: scale(0.4);
  }
`;

const fade = keyframes`
  to {
    opacity: 0;
  }
`;

// From the waiting gate's muted words to the list's own colour.
const pass = keyframes`
  from {
    color: var(--waiting);
  }
`;

// The list stands on the mint project card in both themes, so its colours
// are the card's own: navy words (12.9:1), a navy disc with a mint tick.
export const Ring = styled.span`
  width: 14px;
  height: 14px;
  border: 1.5px solid ${({ theme }) => a(theme.colors.qa.onBlock, 0.45)};
  border-radius: 50%;
  opacity: 0;

  [data-state] & {
    opacity: 1;
  }
`;

export const Tick = styled.span`
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  color: ${({ theme }) => theme.colors.qa.block};
  background: ${({ theme }) => theme.colors.qa.onBlock};
  border-radius: 50%;
`;

// Until the list comes into view ("waiting") each gate shows an empty ring
// and muted words; then ("running") each one ticks in turn. With no state,
// all have passed.
export const Wrapper = styled.div`
  /* Navy at 70% over the mint card: 5.5:1. */
  --waiting: ${({ theme }) => a(theme.colors.qa.onBlock, 0.7)};
  margin-top: 22px;

  &[data-state="waiting"] li {
    color: var(--waiting);
  }

  &[data-state="waiting"] ${Tick}, &[data-state="waiting"] p {
    opacity: 0;
  }

  &[data-state="running"] li,
  &[data-state="running"] p {
    --delay: calc(var(--step) * ${gap}s);
  }

  &[data-state="running"] li {
    animation: ${pass} ${tickTime}s var(--delay) both;
  }

  &[data-state="running"] ${Tick} {
    animation: ${appear} ${tickTime}s var(--delay) ease-out both;
  }

  &[data-state="running"] ${Ring} {
    animation: ${fade} ${tickTime}s var(--delay) both;
  }

  &[data-state="running"] p {
    animation: ${appear} ${tickTime}s var(--delay) ease-out both;
  }
`;

export const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 16px;
  color: ${({ theme }) => theme.colors.qa.onBlock};
`;

export const Item = styled.li`
  display: flex;
  align-items: baseline;
  gap: 10px;
`;

// The ring and the tick in one place, so the words never move.
export const Mark = styled.span`
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 18px;
  align-self: center;

  & > * {
    grid-area: 1 / 1;
  }
`;

// What follows when every gate passes.
export const Result = styled.p`
  margin: 14px 0 0;
  font-size: 16px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.qa.onBlock};

  &::before {
    content: "→";
    content: "→" / "";
    margin-right: 8px;
  }
`;
