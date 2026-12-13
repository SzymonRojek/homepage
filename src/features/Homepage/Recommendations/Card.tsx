import { useRef, useState, type MouseEvent } from "react";
import {
  recommendationsButtons,
  recommendationsSources,
  type Recommendation,
} from "../recommendationsData";
import { Byline } from "./Byline";
import { useKeepInView } from "./useKeepInView";
import { useGrow } from "./useGrow";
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
}

// One recommendation: who wrote it, one or two of their sentences, and a
// button that opens the whole text in their place. A click anywhere on the
// card does the same as that button (the user, 2026-12-13).
export const Card = ({ recommendation }: CardProps) => {
  const { id, pullQuote, fullText, highlight, source } = recommendation;
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useKeepInView(toggle, open);
  // The card grows to its full text and back, rather than jumping (since
  // 2026-12-02). After useKeepInView, so a closing card's button is
  // brought into sight where it will end up.
  const card = useRef<HTMLLIElement>(null);
  const grow = useGrow(card, open);

  const change = () => {
    grow();
    setOpen(!open);
  };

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
    // data-open lets the cards beside an open one keep their own height.
    <Item ref={card} data-open={open || undefined} onClick={pressed}>
      <Quote>
        {/* The byline first, so screen readers also hear who wrote it
            before what they wrote: the figure's first child. */}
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
