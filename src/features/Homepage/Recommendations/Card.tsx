import { useRef, type MouseEvent } from "react";
import {
  recommendationsButtons,
  recommendationsSources,
  type Recommendation,
} from "../recommendationsData";
import { Byline } from "./Byline";
import { useKeepInView } from "./useKeepInView";
import type { Place } from "./layout";
import {
  Item,
  Quote,
  PullQuote,
  FullText,
  Toggle,
  Chevron,
  Foot,
  Source,
} from "./styled";
import { Marked } from "./Marked";

interface CardProps {
  recommendation: Recommendation;
  // Whether this is the one open card, and where it stands in the grid —
  // how many of the six columns it takes and in what order: both are the
  // list's, since one card opening changes the row it is in.
  open: boolean;
  place: Place;
  // Whether a card closing may bring its own button back into sight: not
  // when the page was clicked somewhere else (index.tsx).
  keepInView: boolean;
  onChange: (id: string) => void;
}

// One recommendation: who wrote it, one or two of their sentences, and a
// button that opens the whole text in their place. A click anywhere on the
// card does the same as that button (the user, 2026-12-13).
export const Card = ({
  recommendation,
  open,
  place,
  keepInView,
  onChange,
}: CardProps) => {
  const { id, pullQuote, fullText, highlight, source } = recommendation;
  const toggle = useRef<HTMLButtonElement>(null);
  useKeepInView(toggle, open, keepInView);

  const change = () => onChange(id);

  // The whole card opens and closes, so the pointer's hand follows the card
  // and not its button alone (the user, 2026-12-13). The button is still
  // the control, and it toggles itself: a click that lands on it is left to
  // it, or the card would turn it straight back. A click that ends a
  // selection is someone copying a sentence, not pressing the card.
  const pressed = (event: MouseEvent<HTMLLIElement>) => {
    if (
      (event.target as HTMLElement).closest("button") ||
      window.getSelection()?.toString()
    ) {
      return;
    }
    change();
  };

  const fullTextId = `recommendation-${id}-full`;
  const nameId = `recommendation-${id}-name`;

  return (
    // data-open marks the one card that is open: it takes a whole row and
    // lays its words out across it.
    <Item
      data-open={open || undefined}
      $order={place.order}
      $pairOrder={place.pairOrder}
      $span={place.span}
      onClick={pressed}
    >
      <Quote>
        {/* The byline first, so screen readers also hear who wrote it
            before what they wrote: the figure's first child. On an open
            card it floats to the left and the words run round it. */}
        <Byline recommendation={recommendation} nameId={nameId} />
        <blockquote>
          {/* Both are always in the page, for tools that read the HTML;
              CSS shows one (display: none), so a screen reader never hears
              the pull-quote's words twice. */}
          <PullQuote $shown={!open}>{pullQuote}</PullQuote>
          <FullText id={fullTextId} $shown={open}>
            {fullText.map((paragraph) => (
              <p key={paragraph}>
                <Marked text={paragraph} highlight={highlight} />
              </p>
            ))}
          </FullText>
        </blockquote>
      </Quote>
      {/* The card's foot: its button on the left, where the words came
          from on the right, in words ("Sent by email", "Posted on
          LinkedIn"), so everyone reads it, screen readers and search
          engines included; not a link, as the originals aren't linked. */}
      <Foot>
        {/* "Read more" on all nine: aria-describedby gives each its
            writer's name, so a screen reader hears whose words. */}
        <Toggle
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={fullTextId}
          aria-describedby={nameId}
          onClick={change}
        >
          {open
            ? recommendationsButtons.readLess
            : recommendationsButtons.readMore}
          <Chevron $expanded={open} aria-hidden="true" focusable="false" />
        </Toggle>
        <Source data-source={source}>{recommendationsSources[source]}</Source>
      </Foot>
    </Item>
  );
};
