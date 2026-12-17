import { describe, expect, it } from "vitest";
import { cardPlaces, columns, rowsFor } from "./layout";

// The nine references, as the page has them.
const nine = 9;
// What each card takes when every one of them is closed: a third of the row
// in the grid of three, and its own place in both orders.
const closed = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    order: index,
    pairOrder: index,
    span: columns / 3,
  }));

describe("rowsFor", () => {
  it("fills whole rows of three", () => {
    expect(rowsFor(nine)).toEqual([3, 3, 3]);
    expect(rowsFor(6)).toEqual([3, 3]);
    expect(rowsFor(3)).toEqual([3]);
  });

  it("splits a row rather than strand one card at the end", () => {
    // Four is 3 + 1, which would leave a card alone: two and two instead.
    expect(rowsFor(4)).toEqual([2, 2]);
    expect(rowsFor(7)).toEqual([3, 2, 2]);
  });

  it("gives a short list the row it fills", () => {
    expect(rowsFor(2)).toEqual([2]);
    expect(rowsFor(1)).toEqual([1]);
    expect(rowsFor(0)).toEqual([]);
  });
});

describe("cardPlaces with none open", () => {
  it("leaves every card in its own place, a third of the row each", () => {
    expect(cardPlaces(nine, null)).toEqual(closed(nine));
  });

  it("ignores an index that is nobody's", () => {
    expect(cardPlaces(nine, -1)).toEqual(closed(nine));
    expect(cardPlaces(nine, nine)).toEqual(closed(nine));
  });

  it("gives a row of two half the grid each", () => {
    expect(cardPlaces(4, null).map(({ span }) => span)).toEqual([3, 3, 3, 3]);
  });
});

// In the grid of three (1200px up): the open card takes the whole row and
// the two that shared it pair up, in the row the open card was in.
describe("cardPlaces in rows of three", () => {
  it("puts the open card at the head of its row, the other two under it", () => {
    const places = cardPlaces(nine, 1);

    // David (1) leads the first row, across all six columns; Sushant (0)
    // and John (2) follow him, half the row each.
    expect(places[1]).toMatchObject({ order: 0, span: columns });
    expect(places[0]).toMatchObject({ order: 1, span: columns / 2 });
    expect(places[2]).toMatchObject({ order: 2, span: columns / 2 });
  });

  it("leaves every other row exactly as it was", () => {
    const places = cardPlaces(nine, 1);

    expect(places.slice(3)).toEqual(closed(nine).slice(3));
  });

  it("opens the last row's card at its foot, the pair travelling up", () => {
    const places = cardPlaces(nine, 8);

    // So a long text is never followed by cards the visitor has passed.
    expect(places[8]).toMatchObject({ order: 8, span: columns });
    expect(places[6]).toMatchObject({ order: 6, span: columns / 2 });
    expect(places[7]).toMatchObject({ order: 7, span: columns / 2 });
  });

  it("gives an open card in a row of two the whole row, the other beside nothing", () => {
    const places = cardPlaces(4, 0);

    expect(places[0]).toMatchObject({ order: 0, span: columns });
    expect(places[1]).toMatchObject({ order: 1, span: columns });
  });

  it("fills every row it hands out, whichever card is open", () => {
    for (let openIndex = 0; openIndex < nine; openIndex++) {
      const spans = cardPlaces(nine, openIndex)
        .slice()
        .sort((one, two) => one.order - two.order)
        .map(({ span }) => span);
      // Walking the cards in their own order, each row adds up to the
      // grid's six columns: no row is left part empty.
      let row = 0;
      for (const span of spans) {
        row += span;
        if (row >= columns) {
          expect(row, `with ${openIndex} open`).toBe(columns);
          row = 0;
        }
      }
      expect(row, `the last row with ${openIndex} open`).toBe(0);
    }
  });
});

// Up to 1199px the cards stand two to a row, which CSS makes of the same
// places: the span comes from the stylesheet there, and the order from
// pairOrder (the user, 2026-12-16: "if I click Dave, Sushant appears higher
// up and it should go down").
describe("cardPlaces in rows of two", () => {
  const pairOrders = (openIndex: number | null) =>
    cardPlaces(nine, openIndex).map(({ pairOrder }) => pairOrder);

  it("leads the pair with the open card, the one it shared the row with next", () => {
    // David (1) is the second of his pair, so he takes Sushant's place and
    // Sushant drops under him; everyone after them keeps their own.
    expect(pairOrders(1)).toEqual([1, 0, 2, 3, 4, 5, 6, 7, 8]);
    expect(pairOrders(7)).toEqual([0, 1, 2, 3, 4, 5, 7, 6, 8]);
  });

  it("leaves the order alone where the open card already leads", () => {
    for (const openIndex of [0, 2, 4, 6, 8]) {
      expect(pairOrders(openIndex), `with ${openIndex} open`).toEqual(
        pairOrders(null),
      );
    }
  });

  it("moves no card out of its own pair", () => {
    for (let openIndex = 0; openIndex < nine; openIndex++) {
      const pair = (place: number) => Math.floor(place / 2);
      pairOrders(openIndex).forEach((place, index) => {
        expect(pair(place), `card ${index} with ${openIndex} open`).toBe(
          pair(index),
        );
      });
    }
  });

  it("gives the nine their own places when none is open", () => {
    expect(pairOrders(null)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
