// How long the circle takes to cover the page, and how it eases.
const duration = 600;
const easing = "cubic-bezier(0.2, 0.8, 0.2, 1)";

// The circle's reach: from the button's middle to the window's farthest
// corner, so it covers the whole window when it ends.
export const reach = (x: number, y: number, width: number, height: number) =>
  Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

// The whole page takes the new theme in one frame: while the mark is on the
// document, every transition is off (GlobalStyle). Without it the page's own
// colour, the bar's fill and the buttons each fade at their own pace, and
// the picture the browser takes of the new page catches them part-way, so
// the circle sweeps over sections whose edges show against a page still in
// the old theme (the user, 2026-12-13).
const changeAtOnce = (change: () => void) => {
  const root = document.documentElement;
  root.dataset.themeChanging = "";
  change();
  return () => {
    delete root.dataset.themeChanging;
  };
};

// Runs `change` so the page's new look opens as a circle from `origin`: the
// browser keeps a picture of the page as it was, runs the change, and the
// new page is shown through a circle that grows from the origin's middle.
// Where the browser has no view transitions, with reduced motion, or when
// it refuses one, the change still happens, at once.
export const spread = (origin: HTMLElement, change: () => void) => {
  if (
    typeof document.startViewTransition !== "function" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
  ) {
    // Two frames: the new colours are painted before the page is free to
    // fade anything again.
    const release = changeAtOnce(change);
    requestAnimationFrame(() => requestAnimationFrame(release));
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = reach(x, y, window.innerWidth, window.innerHeight);
  // The mark is on for both of the browser's pictures, the old one and the
  // new: it goes once the circle has finished, when the page under it has
  // nothing left to fade.
  let release = () => {};
  const transition = document.startViewTransition(() => {
    release = changeAtOnce(change);
  });
  void transition.finished.finally(() => release());
  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        { duration, easing, pseudoElement: "::view-transition-new(root)" },
      );
    })
    // A transition the browser skips (another one started, the tab was
    // hidden) has already run the change; there is nothing to draw.
    .catch(() => {});
};
