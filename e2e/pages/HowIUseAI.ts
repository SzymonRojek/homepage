import type { Locator, Page } from "@playwright/test";

// How I use AI: since 2026-12-18 the section opens on the photograph of my
// two screens, with the big line and its lead on it, and then the rows that
// pair what the agent does with what I do. The picture, the veil over it and
// the band that holds them are one part of the page, so they live here; they
// were a strip of their own, DeskPhoto, from 2026-12-15 until then.
export class HowIUseAI {
  readonly root: Locator;
  // The photograph that opens the section, the veil over it with no role of
  // its own, and the band that holds both: shot, scrim, band. The picture is
  // inside a <picture>, which swaps a phone's smaller copy in, so the band
  // is the grandparent.
  readonly shot: Locator;
  readonly scrim: Locator;
  readonly band: Locator;
  // The big line on the picture, and the one line under it.
  readonly bandLine: Locator;
  readonly bandLead: Locator;
  // The rows' headings, their leads.
  readonly leads: Locator;
  // "mine" in the big line, which stands on a block of the accent.
  readonly marked: Locator;
  // The column names over the rows on a desktop: aria-hidden, so found by
  // test id.
  readonly columns: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", { name: "How I use AI" });
    this.shot = this.root.getByRole("img", { name: /two screens/ });
    this.scrim = this.shot.locator("..").locator("+ div");
    this.band = this.shot.locator("..").locator("..");
    this.bandLine = this.band.getByRole("paragraph").first();
    this.bandLead = this.band.getByRole("paragraph").last();
    this.leads = this.root.getByRole("heading", { level: 3 });
    this.marked = this.root.getByText("mine", { exact: true });
    this.columns = page.getByTestId("how-i-use-ai-columns");
  }

  // How the frame is fitted into the band: which copy the browser chose,
  // the share of the frame's width and height on screen (1 is the whole of
  // it; "cover" scales by the longer side and crops the other), which part
  // of it the band keeps, whether anything filters the picture, and where
  // its edges fall.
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
        objectPosition: getComputedStyle(image).objectPosition,
        filter: getComputedStyle(image).filter,
        height: box.height,
        left: box.x,
        right: box.x + box.width,
      };
    });
  }

  // The weight of the veil over the picture: one flat colour, where the two
  // photographs that open a page carry a fall as well. It is the whole of
  // the words' contrast, since what is under them is a photograph.
  veilWeight() {
    return this.scrim.evaluate(
      (veil) => getComputedStyle(veil).backgroundColor,
    );
  }

  // A row's heading, by its lead.
  lead(lead: string) {
    return this.root.getByRole("heading", { name: lead });
  }

  // A row: its heading, then the agent's part and mine.
  row(lead: string) {
    return this.root
      .getByRole("heading", { level: 3, name: lead })
      .locator("..");
  }

  agentPart(lead: string) {
    return this.row(lead)
      .getByRole("paragraph")
      .filter({ hasText: /^The agent / });
  }

  myPart(lead: string) {
    return this.row(lead).getByRole("paragraph").filter({ hasText: /^Me / });
  }
}
