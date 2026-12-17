import { afterEach, describe, expect, it, vi } from "vitest";
import { reflow } from "./reflow";

// The browser carries each card from where it stood to where it lands, as
// it carries the theme's circle (common/ThemeSwitch/spread.ts). What is
// worth holding here is what the page is left with: the cards named while
// they travel, the mark that holds the page's own picture still, and both
// taken off again however the change was made.

const cards = (count = 3) =>
  Array.from({ length: count }, () => document.createElement("li"));

const names = (list: HTMLElement[]) =>
  list.map((card) => card.style.viewTransitionName);

const marked = () => document.documentElement.dataset.cardsMoving !== undefined;

// Two animation frames, as the browser gives them.
const frames = () =>
  new Promise((done) =>
    requestAnimationFrame(() => requestAnimationFrame(done)),
  );

// A transition the test controls: the browser runs the update at once and
// settles when the test lets it.
const viewTransition = () => {
  let arrive = () => {};
  const finished = new Promise<void>((resolve) => {
    arrive = () => resolve();
  });
  const start = vi.fn((update: () => void) => {
    update();
    return { finished };
  });
  Object.defineProperty(document, "startViewTransition", {
    value: start,
    configurable: true,
  });
  return { start, finished, arrive };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, "startViewTransition");
  delete document.documentElement.dataset.cardsMoving;
});

describe("reflow", () => {
  it("changes the cards' places at once where the browser cannot carry them", async () => {
    const list = cards();
    const change = vi.fn();

    reflow(list, change);

    expect(change).toHaveBeenCalledTimes(1);
    // Nothing is named: a name with no transition to run in would stay on
    // the card.
    expect(names(list)).toEqual(["", "", ""]);
    await frames();
    expect(marked()).toBe(false);
  });

  it("changes at once with reduced motion, and starts no transition", async () => {
    const { start } = viewTransition();
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
    }));
    const list = cards();
    const change = vi.fn();

    reflow(list, change);

    expect(change).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();
    expect(names(list)).toEqual(["", "", ""]);
    await frames();
    expect(marked()).toBe(false);
  });

  // The page's own picture is held still while the cards travel over it
  // (GlobalStyle reads the mark), so only the cards appear to move.
  it("marks the document before the change and frees it after", async () => {
    const list = cards();
    const seen = vi.fn(() => marked());

    reflow(list, () => seen());

    expect(seen).toHaveReturnedWith(true);
    await frames();
    expect(marked()).toBe(false);
  });

  it("names every card for the transition, and clears the names once they arrive", async () => {
    const { start, finished, arrive } = viewTransition();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    const list = cards();
    // The names have to be on the cards before the browser takes its first
    // picture, so they are read from inside the update itself.
    const duringChange = vi.fn(() => names(list));

    reflow(list, () => duringChange());

    expect(start).toHaveBeenCalledTimes(1);
    expect(duringChange).toHaveReturnedWith([
      "reference-0",
      "reference-1",
      "reference-2",
    ]);
    expect(marked()).toBe(true);

    arrive();
    await finished;
    await Promise.resolve();

    expect(names(list)).toEqual(["", "", ""]);
    expect(marked()).toBe(false);
  });

  // A press part-way through starts a second transition and the browser
  // drops the first. Only the last one may clear the names, or it would
  // strip them from the cards the new one is still moving.
  it("leaves a change that is still running its names", async () => {
    const first = viewTransition();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    const list = cards();

    reflow(list, () => {});
    const second = viewTransition();
    reflow(list, () => {});

    first.arrive();
    await first.finished;
    await Promise.resolve();

    // The second transition's names and mark stand.
    expect(names(list)).toEqual(["reference-0", "reference-1", "reference-2"]);
    expect(marked()).toBe(true);

    second.arrive();
    await second.finished;
    await Promise.resolve();

    expect(names(list)).toEqual(["", "", ""]);
    expect(marked()).toBe(false);
  });
});
