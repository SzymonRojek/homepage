import styled, { keyframes } from "styled-components";
import a from "color-alpha";

// The time between the starts of two gates; how long one runs, its ring
// turning, before it passes; and how long its tick takes to land.
const gap = 0.5;
const runTime = 0.4;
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

// Its end written out rather than left to the browser: in Safari the
// first gate's time stayed hidden once its fade was over (the Safari
// workflow, 2026-12-02).
const reveal = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

// From the waiting gate's muted words to the list's own colour, as the
// gate starts.
const start = keyframes`
  from {
    color: var(--waiting);
  }
`;

// The running gate's ring: one turn, with a quarter of it clear, so it
// reads as a spinner, in the card's full ink rather than the waiting
// ring's faint one.
const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const running = keyframes`
  from,
  to {
    border-color: var(--running);
    border-right-color: transparent;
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

// About how long the gate takes, on the right, in the system's monospace
// as CI writes it, on one line. While the gates run it appears as its gate
// passes, with the tick, as a CI log gives a step's time once the step is
// done (the user, 2026-12-02: shown from the start, it told nothing).
export const Took = styled.span`
  flex: none;
  margin-left: auto;
  padding-left: 12px;
  font-family: ${({ theme }) => theme.fontMono};
  font-size: 13px;
  white-space: nowrap;
`;

// Until the list comes into view ("waiting") each gate shows an empty ring
// and muted words; then ("running") each one runs in turn, its ring
// spinning, and ticks as it passes, its time appearing beside it. With no
// state, all have passed, their times shown.
export const Wrapper = styled.div`
  /* Navy at 70% over the mint card: 5.5:1. */
  --waiting: ${({ theme }) => a(theme.colors.qa.onBlock, 0.7)};
  --running: ${({ theme }) => theme.colors.qa.onBlock};
  margin-top: 22px;

  &[data-state="waiting"] li {
    color: var(--waiting);
  }

  &[data-state="waiting"]
    ${Tick},
    &[data-state="waiting"]
    ${Took},
    &[data-state="waiting"]
    p {
    opacity: 0;
  }

  &[data-state="running"] li,
  &[data-state="running"] p {
    --delay: calc(var(--step) * ${gap}s);
    --passed: calc(var(--delay) + ${runTime}s);
  }

  &[data-state="running"] li {
    animation: ${start} ${tickTime}s var(--delay) both;
  }

  &[data-state="running"] ${Tick} {
    animation: ${appear} ${tickTime}s var(--passed) ease-out both;
  }

  &[data-state="running"] ${Took} {
    animation: ${reveal} ${tickTime}s var(--passed) ease-out both;
  }

  /* It turns while its gate runs and keeps its open side as it fades. */
  &[data-state="running"] ${Ring} {
    animation:
      ${spin} ${runTime}s var(--delay) linear forwards,
      ${running} ${runTime}s var(--delay) forwards,
      ${fade} ${tickTime}s var(--passed) both;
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

// The gate's name, which wraps when the card is narrow.
export const Name = styled.span`
  min-width: 0;
`;

// The same time in words, for screen readers only.
export const Spoken = styled.span`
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
