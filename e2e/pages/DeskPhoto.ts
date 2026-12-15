import type { Locator, Page } from "@playwright/test";

// The photograph of the two screens, between How I test and How I use AI.
// It has no heading and no words of its own, so the picture is the part:
// it fills its strip, and its box is the strip's.
export class DeskPhoto {
  readonly shot: Locator;

  constructor(page: Page) {
    this.shot = page.getByRole("img", { name: /two screens/ });
  }

  // How the frame is fitted into the strip: which cut the browser chose,
  // the share of the frame's width and height on screen (1 is the whole of
  // it; "cover" scales by the longer side and crops the other), and whether
  // anything filters the picture.
  async framing() {
    return this.shot.evaluate((element) => {
      const image = element as HTMLImageElement;
      const box = image.getBoundingClientRect();
      const scale = Math.max(
        box.width / image.naturalWidth,
        box.height / image.naturalHeight,
      );
      return {
        cut: image.currentSrc.split("/").pop()?.split("?")[0] ?? "",
        acrossShown: box.width / (image.naturalWidth * scale),
        downShown: box.height / (image.naturalHeight * scale),
        filter: getComputedStyle(image).filter,
        left: box.x,
        right: box.x + box.width,
      };
    });
  }
}
