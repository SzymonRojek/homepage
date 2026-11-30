import { test, expect, themeSwitch } from "./fixtures";

test.describe("Recommendations", () => {
  test("quotes nine colleagues in the last section, before the footer", async ({
    page,
  }) => {
    await page.goto("./");

    await expect(
      page.getByRole("main").getByRole("heading", { level: 2 }).last(),
    ).toHaveText("References");
    await expect(
      page.getByText("In the words of the people I’ve worked with", {
        exact: true,
      }),
    ).toBeVisible();
    const quotes = page
      .getByRole("list", { name: "Recommendations from colleagues" })
      .getByRole("listitem");
    await expect(quotes).toHaveCount(9);
    // The newest first, and David's (the second) beside it at the top.
    await expect(quotes.first()).toContainText("Sushant Gupta");
    // John's and David's are the two that back up the AI section above.
    await expect(
      quotes.filter({ hasText: "John Burrows" }).locator("mark"),
    ).toHaveText("a great understanding of the latest AI technologies");
    const karthikeyan = quotes.filter({ hasText: "Karthikeyan Palanivel" });
    await expect(karthikeyan.locator("mark")).toHaveText(
      "highly skilled professional",
    );
    const david = quotes.filter({ hasText: "David Puttock" });
    await expect(david.locator("mark")).toHaveText(
      "rapid progression in his technical abilities",
    );
    const sushant = quotes.filter({ hasText: "Sushant Gupta" });
    await expect(sushant.locator("mark")).toHaveText(
      "edge-case scenarios that others overlooked",
    );
    // Theirs came by email, so their cards carry the at-sign, not LinkedIn.
    await expect(david.locator("svg")).toHaveAttribute("data-source", "email");
    await expect(sushant.locator("svg")).toHaveAttribute(
      "data-source",
      "email",
    );
    await expect(
      quotes.filter({ hasText: "Meena Yuvaraj" }).locator("svg"),
    ).toHaveAttribute("data-source", "linkedin");
    // The at-sign is cut out of each tile by a mask of that card's own, so
    // the two email cards never share an id and both tiles are drawn.
    const maskIds = await quotes
      .locator("mask")
      .evaluateAll((masks) => masks.map((mask) => mask.id));
    expect(new Set(maskIds).size).toBe(2);
    // Jim's closing line, marked in his card.
    await expect(
      quotes.filter({ hasText: "Jim Grinsfelder" }).locator("mark"),
    ).toHaveText("you will be fortunate if you get to work with him");
    expect((await karthikeyan.boundingBox())!.y).toBeLessThan(
      (await quotes.filter({ hasText: "Jim Grinsfelder" }).boundingBox())!.y,
    );
  });

  test("sets the cards apart from the band by their colour alone, in both themes", async ({
    page,
  }) => {
    await page.goto("./");

    const references = page.getByRole("region", { name: "References" });
    const card = references
      .getByRole("listitem")
      .filter({ hasText: "Sushant Gupta" });
    const name = card.getByText("Sushant Gupta", { exact: true });
    const phrase = card.locator("mark");
    const marked = references.getByText("worked with", { exact: true });

    // Light: white cards on the lavender band, rounded, with no border.
    await expect(references).toHaveCSS(
      "background-color",
      "rgb(238, 240, 255)",
    );
    await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(card).toHaveCSS("border-top-left-radius", "24px");
    await expect(card).toHaveCSS("border-top-width", "0px");
    // Who wrote it, in the headings' navy: it is not a link, and no longer
    // wears a link's colour.
    await expect(name).toHaveCSS("color", "rgb(0, 28, 74)");
    // The key phrase on a pale mint marker; the big line's marked words in
    // the brand blue, with no marker behind them.
    await expect(phrase).toHaveCSS("background-color", "rgb(194, 253, 238)");
    await expect(marked).toHaveCSS("color", "rgb(75, 102, 254)");
    await expect(marked).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

    await themeSwitch(page).click();
    // Dark: the card colour on a band one step up from the page, a
    // see-through mint marker, and the soft blue for the marked words.
    await expect(references).toHaveCSS("background-color", "rgb(18, 29, 87)");
    await expect(card).toHaveCSS("background-color", "rgb(27, 41, 112)");
    await expect(card).toHaveCSS("border-top-width", "0px");
    await expect(name).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(phrase).toHaveCSS(
      "background-color",
      "rgba(101, 251, 210, 0.24)",
    );
    await expect(marked).toHaveCSS("color", "rgb(117, 138, 254)");
    await expect(marked).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });
});
