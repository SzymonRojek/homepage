// How long the circle takes to cover the page, and how it eases.
const duration = 600;
const easing = "cubic-bezier(0.2, 0.8, 0.2, 1)";

// The circle's reach: from the button's middle to the window's farthest
// corner, so it covers the whole window when it ends.
export const reach = (x: number, y: number, width: number, height: number) =>
  Math.hypot(Math.max(x, width - x), Math.max(y, height - y));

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
    change();
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = reach(x, y, window.innerWidth, window.innerHeight);
  const transition = document.startViewTransition(change);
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
