// How far down the page the window is: 0 at the top, 1 at the very end. A
// page no taller than its window has nowhere to scroll, so it is 0.
export const scrollProgress = (
  scrollY: number,
  pageHeight: number,
  windowHeight: number,
) => {
  const room = pageHeight - windowHeight;

  if (room <= 0) {
    return 0;
  }

  return Math.min(1, Math.max(0, scrollY / room));
};

// Whether any of the footer is in the window: its top edge has come up past
// the window's bottom edge. The button is hidden then (the user,
// 2026-11-30): at the end of the page there is nothing left to scroll past,
// and the footer's own links and the theme switch stay clear. It used to
// stay in sight there, resting above the footer.
export const footerInView = (footerTop: number, windowHeight: number) =>
  footerTop < windowHeight;

// The page has to move this far before the button appears: at the top there
// is nowhere to go back to, and the hero stays clear.
export const showAfter = 400;
