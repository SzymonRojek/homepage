import { flushSync } from "react-dom";

// A card opening changes where every card stands: it takes a whole row,
// the two beside it go down, and the row left short at the end widens to
// fill the page (layout.ts). The browser carries each card from where it
// was to where it lands, rather than letting the grid jump, with a view
// transition — the same mechanism as the theme's circle
// (common/ThemeSwitch/spread.ts), which is why there is no hand-rolled
// animation here: the browser alone can move a card and change its size
// without stretching the words inside it.
//
// Where the browser has no view transitions, and with reduced motion, the
// cards change places at once, as a card's text used to appear at once
// there before this.

// The mark on the document while the cards are moving: GlobalStyle reads
// it and holds the page's own picture still, so only the named cards
// travel over it. It is set before the change and lifted once they have
// arrived, whichever path below is taken.
//
// It also kept the top bar from reacting to the scrolling a card change
// causes (the user, 2026-12-16), until later the same day, when he had the
// bar stay in sight at all times: there is nothing left for it to react
// with.
const marked = "cardsMoving";

// Each card is named for the transition, through the CSSOM and never as a
// style attribute in the markup, which the content security policy
// refuses. The name has to be on the element before the browser takes its
// first picture, so it is written here and not rendered by React.
const nameOf = (index: number) => `reference-${index}`;

// A press part-way through a change starts a new transition and the
// browser drops the one running. Only the last one may clear the names, or
// it would strip them from the cards the new one is still moving.
let latest = 0;

export const reflow = (cards: HTMLElement[], change: () => void) => {
  const root = document.documentElement;
  const mine = ++latest;
  const clear = () => {
    if (mine !== latest) return;
    delete root.dataset[marked];
    cards.forEach((card) => {
      card.style.removeProperty("view-transition-name");
    });
  };

  root.dataset[marked] = "";

  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  ) {
    change();
    // Two frames, as the theme's circle takes where it cannot be drawn:
    // long enough for the scroll the change caused to have been dealt
    // with before the bar listens again.
    requestAnimationFrame(() => requestAnimationFrame(clear));
    return;
  }

  cards.forEach((card, index) => {
    card.style.viewTransitionName = nameOf(index);
  });

  // The change has to be in the page before the browser takes its second
  // picture, so React is made to render it there and then; outside a
  // transition it is left to render as it would.
  const transition = document.startViewTransition(() => flushSync(change));
  void transition.finished.finally(clear);
};
