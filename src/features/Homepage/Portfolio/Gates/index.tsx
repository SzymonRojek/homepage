import { useRef, type CSSProperties } from "react";
import type { Gates as GatesData } from "../projectsData";
import { useScrollReveal } from "../useScrollReveal";
import { took } from "./took";
import {
  Wrapper,
  List,
  Item,
  Mark,
  Ring,
  Tick,
  Name,
  Took,
  Spoken,
  Result,
} from "./styled";

interface GatesProps {
  title: string;
  gates: GatesData;
}

// Each line's place in the run, for its delay in the animation.
const step = (index: number) => ({ "--step": index }) as CSSProperties;

const wait = (element: HTMLElement) => {
  element.dataset.state = "waiting";
};

const run = (element: HTMLElement) => {
  element.dataset.state = "running";
};

// The CI gates as a checklist that runs like the pipeline: when the card
// comes into view, each gate runs in turn, its ring turning as a spinner,
// then ticks, and the deploy shows last. Beside each, about how long it
// takes on GitHub (since 2026-12-02). Without the animation (see
// useScrollReveal) every gate shows passed.
export const Gates = ({ title, gates: { checks, result } }: GatesProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useScrollReveal(ref, wait, run);

  return (
    <Wrapper ref={ref}>
      <List aria-label={`${title}: CI gates, all passing`}>
        {checks.map(({ name, seconds }, index) => {
          const { shown, spoken } = took(seconds);
          return (
            <Item key={name} style={step(index)}>
              <Mark aria-hidden="true">
                <Ring data-testid="gate-ring" />
                <Tick>✓</Tick>
              </Mark>
              <Name>{name}</Name>
              {/* "~15s" for the eye; "about 15 seconds" for a screen
                  reader, which would read the marks as symbols. */}
              <Took aria-hidden="true">{shown}</Took>
              <Spoken>, {spoken}</Spoken>
            </Item>
          );
        })}
      </List>
      <Result style={step(checks.length)}>{result}</Result>
    </Wrapper>
  );
};
