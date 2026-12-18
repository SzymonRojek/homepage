import { Strip } from "./styled";
import type { WavePlace } from "./styled";
import HeroShape from "./wave-hero.svg?react";

export { waveHeight } from "./styled";

interface WaveProps {
  // What it closes or opens: the hero's bottom edge, the foot of a
  // photograph inside its band (the references page's, How I use AI's), or
  // the footer's top.
  at: WavePlace;
  // For a place that lays it out itself (the footer puts it over its top).
  className?: string;
}

// The page's soft edges: the hero ends in a wave, so does the photograph
// How I use AI opens on, and the footer opens on one, so those blocks meet
// the next along one long, uneven swell instead of a straight line.
// Decoration alone: screen readers and the keyboard pass it by.
export const Wave = ({ at, className }: WaveProps) => (
  <Strip
    // The hero's swell is turned the other way: a file of its own, which
    // the references page's photograph takes too, since the page's colour
    // rises into the band above it there as well.
    as={
      at === "hero" || at === "photo" || at === "aiPhoto"
        ? HeroShape
        : undefined
    }
    $at={at}
    className={className}
    aria-hidden="true"
    focusable="false"
    data-testid={`${at}-wave`}
  />
);
