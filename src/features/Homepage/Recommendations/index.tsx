import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  recommendations,
  recommendationsFeatured,
  recommendationsHeading,
} from "../recommendationsData";
import { Section, SectionLabel } from "../Section";
import { Card } from "./Card";
import { cardPlaces } from "./layout";
import { reflow } from "./reflow";
import { List } from "./styled";

const isFeatured = ({ id }: { id: string }) =>
  recommendationsFeatured.includes(id);
// The three that lead (the user's choice, 2026-11-30), so they fill the
// first row, then the other six; each part newest first.
const inOrder = [
  ...recommendations.filter(isFeatured),
  ...recommendations.filter((item) => !isFeatured(item)),
];

// What people I worked with wrote, word for word: all nine, each with who
// wrote it, one or two of their sentences and a button for the whole text.
//
// Its own page since 2026-12-13 (/references/, features/References), where
// the page's h1 carries the big line that used to open the section and the
// page's lead says who wrote them. On the homepage until then it was the
// last section, on a band of its own, opening on that big line with three
// cards under it and the other six behind a "Show all references" button;
// a page about the references has no reason to hold six of them back, so
// the button, the band and the six hidden cards all went with the move.
//
// **Which card is open is the list's own state since 2026-12-16**, not
// each card's, because on wide screens it decides where every other card
// stands: the open one takes a whole row, its row-mates go down, and the
// row left short widens to fill the page (layout.ts). One is open at a
// time, as How I test's stages are: a second row opening elsewhere in the
// grid would leave the rows between them part empty, which is the one
// thing the user asked this layout never to do.
export const Recommendations = () => {
  // Which card is open, and whether the card itself was pressed to get
  // there: a card closed by a click somewhere else on the page must not
  // pull the page back to itself (see `byPress` below).
  const [open, setOpen] = useState<{ id: string | null; byPress: boolean }>({
    id: null,
    byPress: true,
  });
  const openId = open.id;
  const list = useRef<HTMLUListElement>(null);

  const openIndex = inOrder.findIndex(({ id }) => id === openId);
  const places = cardPlaces(inOrder.length, openIndex < 0 ? null : openIndex);

  // **The card that opens is put where it can be read at once** (the user,
  // 2026-12-16): on a wide screen it takes a whole row, it may step up to
  // the head of that row, and its whole text is longer than the pull-quote
  // it replaces, so its foot can fall below the window. "nearest" moves
  // the page only where it must — the card's top comes to rest under the
  // header, which html's scroll-padding-top already allows for, and a card
  // that is in sight already is left exactly where it is. Instantly, and
  // inside the change itself, so the page has settled before the cards
  // travel; the top bar ignores this scrolling, since it is the page's
  // doing and not the visitor's (reflow.ts).
  //
  // Here and not in the card, because when one card opens another closes,
  // and that one brings its own button back into sight (useKeepInView):
  // the list's effect runs after every card's, so the card being read wins
  // over the card being folded away.
  useLayoutEffect(() => {
    if (openIndex < 0) return;
    const card = list.current?.children[openIndex];
    if (card instanceof HTMLElement) {
      card.scrollIntoView?.({ block: "nearest", behavior: "instant" });
    }
  }, [openIndex]);

  // The browser carries the cards from their old places to their new ones
  // (reflow.ts); where it cannot, they are simply in their new places.
  const show = useCallback((id: string | null, byPress: boolean) => {
    const cards = [...(list.current?.children ?? [])] as HTMLElement[];
    reflow(cards, () => {
      setOpen({ id, byPress });
    });
  }, []);

  const change = (id: string) => show(openId === id ? null : id, true);

  // **A click anywhere off the cards folds the open one back** (the user,
  // 2026-12-16): the grid returns to the nine it started as. A click inside
  // the list is the cards' own — on another card it moves there, on the
  // open card it closes it — and a click that ends a text selection is
  // someone copying a sentence, as it is on a card. Only while one is open,
  // so the page carries no listener it has no use for.
  useEffect(() => {
    if (!openId) return;
    const closeFromOutside = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Node && list.current?.contains(target)) return;
      if (window.getSelection()?.toString()) return;
      show(null, false);
    };
    document.addEventListener("click", closeFromOutside);
    return () => document.removeEventListener("click", closeFromOutside);
  }, [openId, show]);

  return (
    <Section aria-labelledby="references">
      <SectionLabel id="references">{recommendationsHeading}</SectionLabel>
      <List ref={list} aria-label="Recommendations from colleagues">
        {inOrder.map((item, index) => (
          <Card
            key={item.id}
            recommendation={item}
            open={item.id === openId}
            place={places[index]}
            keepInView={open.byPress}
            onChange={change}
          />
        ))}
      </List>
    </Section>
  );
};
