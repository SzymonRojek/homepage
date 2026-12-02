import { useCallback, useRef, useState, type Ref } from "react";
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
  // False while this is one of the six behind "Show all references": the
  // card stays in the page, for search engines and AI tools that read the
  // HTML, and is hidden with CSS.
  shown: boolean;
  // The section moves focus here when "Show all" reveals this card first.
  ref?: Ref<HTMLLIElement>;
}

// One recommendation: who wrote it, one or two of their sentences, and a
// button that opens the whole text in their place.
export const Card = ({ recommendation, shown, ref }: CardProps) => {
  const { id, pullQuote, fullText, highlight, source } = recommendation;
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useKeepInView(toggle, open);
  // The card grows to its full text and back, rather than jumping (since
  // 2026-12-02). After useKeepInView, so a closing card's button is
  // brought into sight where it will end up.
  const card = useRef<HTMLLIElement | null>(null);
  const grow = useGrow(card, open);
  const setCard = useCallback(
    (node: HTMLLIElement | null) => {
      card.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const fullTextId = `recommendation-${id}-full`;
  const nameId = `recommendation-${id}-name`;

  return (
    // Focusable from script alone, and only the card that takes focus.
    // data-open lets the cards beside an open one keep their own height.
    <Item
      ref={setCard}
      tabIndex={ref ? -1 : undefined}
      data-open={open || undefined}
      $shown={shown}
    >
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
          onClick={() => {
            grow();
            setOpen(!open);
          }}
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
