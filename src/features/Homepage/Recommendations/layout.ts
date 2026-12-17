// How wide each card is in the grid, and what one opening does to the
// rest (the user, 2026-12-16). **Two layouts, both worked out here**: rows
// of three from 1200px (`order`, `span`) and rows of two up to
// tabletHorizontalMax (`pairOrder`, with the span set in CSS). Which one a
// visitor sees is CSS's own answer, since the build cannot know the width;
// what each needs is a number, and both numbers are rendered on every card
// (styled.ts picks one per width). On a phone the cards stand in one column
// and neither applies.
//
// The grid has six columns, not three, so a row can hold three cards
// (span 2), two (span 3) or one (span 6) without a fraction of a column
// anywhere, and **no row is ever left part empty**.
//
// **The change is the clicked card's own row and nothing else** (the
// user's rule, given card by card): that row becomes two — the card itself
// across the whole page, and the two that shared it with it as a pair, each
// half the page wide. Every other row stands as it was.
//
// Which of the two rows comes first is the one thing that changes down the
// grid: the open card leads, and its two neighbours drop under it (click
// Sushant and David and John go down; click David and Sushant and John go
// down), **except in the last row, where the card opens at the foot and the
// pair travels up** (click Oskar and Jim and Dawid go up and share the row
// above it). So the long text is never followed by cards the visitor has
// already passed.
//
// The sums are here, away from the styles and the state, because they are
// the part worth testing: they hold for any number of references, not only
// today's nine.

export const columns = 6;

// How many cards a full row holds.
const perRow = 3;

// How the closed cards fill whole rows: threes, and where the count leaves
// one over, two rows of two rather than a row with a single card stranded
// in it (7 is 3 + 2 + 2, not 3 + 3 + 1).
export const rowsFor = (count: number): number[] => {
  const rows: number[] = [];
  let left = count;
  while (left > 0) {
    const take = left === perRow + 1 ? 2 : Math.min(perRow, left);
    rows.push(take);
    left -= take;
  }
  return rows;
};

// A row of three gives each card two columns, a row of two gives three,
// and a card on its own takes all six.
const spansFor = (rows: number[]) =>
  rows.flatMap((size) => Array.from({ length: size }, () => columns / size));

const upTo = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, step) => from + step);

// The row an index falls in: which row, where it starts and how many cards
// stand in it.
const rowOf = (rows: number[], index: number) => {
  let start = 0;
  let row = 0;
  while (row < rows.length - 1 && index >= start + rows[row]) {
    start += rows[row];
    row += 1;
  }
  return { row, start, size: rows[row] };
};

export interface Place {
  // Where the card stands among the others (CSS order). It is the card's
  // own place in the list for every card but the three in the open card's
  // row, where the open card moves to the head of the row, or to its foot
  // in the last row.
  order: number;
  // How many of the six columns it takes.
  span: number;
  // The same place for the rows of two: the card's own, but for the pair
  // the open card is in, where it leads and the card it shared the row
  // with drops under it (the user, 2026-12-16: "if I click Dave, Sushant
  // appears higher up and it should go down"). Only the second of a pair
  // has anything to swap; the first already leads. The open card then
  // takes the whole row (`[data-open]` in styled.ts), so the one that
  // dropped shares the next row with the card that followed it, and no row
  // is left part empty.
  pairOrder: number;
}

// The place of every card, by its index in the list, with one open or none.
export const cardPlaces = (
  count: number,
  openIndex: number | null,
): Place[] => {
  const rows = rowsFor(count);
  const places = spansFor(rows).map((span, order) => ({
    order,
    span,
    pairOrder: order,
  }));
  if (openIndex === null || openIndex < 0 || openIndex >= count) {
    return places;
  }

  // The rows of two: the open card leads its pair.
  if (openIndex % 2 === 1) {
    places[openIndex].pairOrder = openIndex - 1;
    places[openIndex - 1].pairOrder = openIndex;
  }

  const { row, start, size } = rowOf(rows, openIndex);
  const mates = upTo(start, start + size).filter(
    (index) => index !== openIndex,
  );
  // In the last row the open card goes under its neighbours; anywhere else
  // it leads and they drop below it.
  const order =
    row === rows.length - 1 ? [...mates, openIndex] : [openIndex, ...mates];

  order.forEach((index, step) => {
    places[index] = {
      ...places[index],
      order: start + step,
      span: index === openIndex ? columns : columns / (size - 1),
    };
  });
  return places;
};
