import { fireEvent, render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import themeReducer from "../../../common/themeSlice";
import { themeLight } from "../../../core/App/theme";
import { TopBar } from ".";

const renderTopBar = (
  onHomepage?: boolean,
  onDark?: boolean,
  currentPath?: string,
) =>
  render(
    <Provider
      store={configureStore({
        reducer: { theme: themeReducer },
        preloadedState: { theme: { isDarkTheme: false, hasUserChoice: false } },
      })}
    >
      <ThemeProvider theme={themeLight}>
        <TopBar
          onHomepage={onHomepage}
          onDark={onDark}
          currentPath={currentPath}
        />
      </ThemeProvider>
    </Provider>,
  );

// The menu button is hidden on wide screens, which is all jsdom can see, and
// a hidden element has no accessible name; it is found by its aria-label.
describe("TopBar", () => {
  // Two groups since 2026-12-13, at the user's word: the four links that
  // scroll within the homepage, then References, a page of its own, and
  // "Test strategy", which leads nowhere itself and opens the five strategy
  // pages (the hub it linked to went the same day; it was named "This site"
  // until later that day, when the user asked for the pages' own term, with
  // the site named in a caption under it).
  it("links to the four sections, then References, then “Let’s talk”", () => {
    renderTopBar();

    const links = within(
      screen.getByRole("navigation", { name: "Sections" }),
    ).getAllByRole("link");
    expect(links.map(({ textContent }) => textContent)).toEqual([
      "How I test",
      "AI",
      "Experience",
      "Skills",
      "References",
      "Let’s talk",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#how-i-test",
      "#how-i-use-ai",
      "#experience",
      "#skills",
      // A page of its own, not a section of this one.
      "/references/",
      "#contact",
    ]);
    // "Test strategy" is not among them: it is the one item in the bar that
    // opens instead of leading somewhere.
    expect(screen.queryByRole("link", { name: "Test strategy" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "Test strategy" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  // A hash leads back to the homepage; an address of its own is already
  // one, so the two page links are left alone.
  it("leads back to the homepage from a page of its own", () => {
    renderTopBar(false);

    const links = within(
      screen.getByRole("navigation", { name: "Sections" }),
    ).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/#how-i-test",
      "/#how-i-use-ai",
      "/#experience",
      "/#skills",
      "/references/",
      // Every page ends on the footer, so the contact stays on the page.
      "#contact",
    ]);
    expect(screen.getByRole("link", { name: "Szymon Rojek" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("has a way back to the top and “Let’s talk”, no theme switch", () => {
    renderTopBar();

    // My name alone as the wordmark, linking back to the top, with no job
    // title beside it.
    const brand = screen.getByRole("link", { name: /^Szymon Rojek/ });
    expect(brand).toHaveAttribute("href", "#top");
    expect(brand).toHaveAccessibleName("Szymon Rojek");
    expect(screen.getByRole("link", { name: "Let’s talk" })).toHaveAttribute(
      "href",
      "#contact",
    );
    // The theme switch is in the footer.
    expect(screen.queryByRole("button", { name: "Dark mode" })).toBeNull();
  });

  // The wordmark is a drawing of my name, "Szymon" over "Rojek", with the
  // long stroke of the y running down into the R. The link carries the name
  // and the drawing is hidden, so a screen reader hears it once.
  it("draws my name in two colours, still one name to a screen reader", () => {
    renderTopBar();

    const brand = screen.getByRole("link", { name: "Szymon Rojek" });
    expect(brand).toHaveAccessibleName("Szymon Rojek");
    // No words beside the drawing, which would be read a second time.
    expect(brand.textContent).toBe("");
    const drawings = brand.querySelectorAll("svg");
    expect(drawings).toHaveLength(1);
    expect(drawings[0]).toHaveAttribute("aria-hidden", "true");
    // Its own width and height give it its shape on the page: about twice
    // as wide as tall, the two words one over the other.
    expect(drawings[0]).toHaveAttribute("viewBox", "0 0 3964 1898");
    // Two shapes: "Szymon", which the styles colour by its class, then the
    // y's long stroke with "Rojek", in the link's own colour.
    const parts = Array.from(brand.querySelectorAll("svg > path"));
    expect(parts).toHaveLength(2);
    expect(parts[0]).toHaveClass("first-name");
    expect(parts[0]).not.toHaveAttribute("fill");
    expect(parts[1]).toHaveAttribute("fill", "currentColor");
  });

  it("keeps “Let’s talk” in the menu, after the links", () => {
    renderTopBar();

    const nav = screen.getByRole("navigation", { name: "Sections" });
    expect(nav).toHaveAttribute("id", "site-menu");
    const contact = within(nav).getByRole("link", { name: "Let’s talk" });
    // "Test strategy", the item that opens the pages, is last since
    // 2026-12-13.
    const lastSection = within(nav).getByRole("button", {
      name: "Test strategy",
    });
    expect(
      lastSection.compareDocumentPosition(contact) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("closes the menu when “Let’s talk” is chosen", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.click(screen.getByRole("link", { name: "Let’s talk" }));

    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("opens and closes the menu with its button", () => {
    renderTopBar();

    const button = screen.getByLabelText("Menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", "site-menu");
    expect(document.getElementById("site-menu")).toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  // The strip has no fill in any state since 2026-12-16 (the user: it stands
  // at the top of the page and answers the scroll in nothing), so where the
  // band under it is a photograph its words are white throughout — the
  // phone menu, the one thing that still filled it that morning, included.
  // The mark is on the strip rather than a prop on each word, so the
  // build's copy and the browser's first render agree.
  it("keeps the photograph's colours whatever is open", () => {
    renderTopBar(true, true);

    const bar = screen.getByRole("banner");
    expect(bar).toHaveAttribute("data-on-dark", "");

    fireEvent.click(screen.getByLabelText("Menu"));
    expect(bar).toHaveAttribute("data-on-dark", "");

    fireEvent.click(screen.getByRole("button", { name: "Test strategy" }));
    expect(bar).toHaveAttribute("data-on-dark", "");
  });

  // On the strategy pages a band stands under the bar, not a picture, and
  // there the words are the heading ink.
  it("takes no photograph's colours where a band stands under it", () => {
    renderTopBar(false);

    expect(screen.getByRole("banner")).not.toHaveAttribute("data-on-dark");
  });

  // **A link that moves the page the visitor is already on closes the
  // menu; a link that loads another page leaves it exactly as it is**
  // (the user, 2026-12-17): the roll takes 0.35 s and the browser takes
  // its own time over a new document, so the two ran one over the other
  // and the navigation hung half way up until the page changed.
  it("closes the menu when a link on this page is chosen", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.click(screen.getByRole("link", { name: "Skills" }));

    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("leaves the menu standing while another page loads", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.click(screen.getByRole("link", { name: "References" }));

    expect(button).toHaveAttribute("aria-expanded", "true");
  });

  // A click that opens the link elsewhere - a new tab, a new window -
  // leaves this page standing, so nothing is closed and nothing is held:
  // the visitor may pick a second page, and the links that close the menu
  // still close it.
  it("holds nothing back when a page is opened in a new tab", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.click(screen.getByRole("link", { name: "References" }), {
      metaKey: true,
    });
    expect(button).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(screen.getByRole("link", { name: "Skills" }));
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  // The wordmark takes the visitor to the top of the homepage, so the menu
  // goes with it there; off the homepage it loads a page, and the menu is
  // left standing as every page link leaves it.
  it("closes the menu from the wordmark on the homepage alone", () => {
    const { unmount } = renderTopBar();
    const onHome = screen.getByLabelText("Menu");
    fireEvent.click(onHome);

    fireEvent.click(screen.getByRole("link", { name: "Szymon Rojek" }));
    expect(onHome).toHaveAttribute("aria-expanded", "false");

    unmount();
    renderTopBar(false);
    const awayFromHome = screen.getByLabelText("Menu");
    fireEvent.click(awayFromHome);

    fireEvent.click(screen.getByRole("link", { name: "Szymon Rojek" }));
    expect(awayFromHome).toHaveAttribute("aria-expanded", "true");
  });

  it("closes the menu on Escape and gives focus back to the button", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    // jsdom ignores media queries, so the button keeps its wide-screen
    // display: none, and a hidden element can't take focus (jsdom 30.1.2+).
    // Show it as on a phone, where the menu is used.
    button.style.display = "grid";
    fireEvent.click(button);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("closes the menu on a click outside the bar, but not inside it", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.pointerDown(screen.getByRole("navigation", { name: "Sections" }));
    expect(button).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(document.body);
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("opens the five pages under “Test strategy”, and leads nowhere itself", () => {
    renderTopBar();

    // Closed: none of the pages is in the way of the section links.
    const toggle = screen.getByRole("button", { name: "Test strategy" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", "this-site-pages");
    // The panel's list keeps the name the item had: the strategy pages'
    // own side nav is already "Test strategy pages", and two lists of one
    // name in a page cannot be told apart.
    expect(screen.queryByRole("list", { name: "This site pages" })).toBeNull();

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const panel = screen.getByRole("list", { name: "This site pages" });
    const links = within(panel).getAllByRole("link");
    // The five pages. "The case study" stood first, above a hairline, and
    // each title carried its number, until 2026-12-13: the user had both
    // taken out, and then the hub page itself, so these are the whole of
    // the menu. **Since 2026-12-17 a row carries its title and a line of
    // what the page holds**, so a visitor picks the page that answers the
    // question he came with and not the one whose title he half
    // remembers; the words of the line are the page's own `menuLine`.
    expect(links.map(({ textContent }) => textContent)).toEqual([
      "Risk analysis Fifteen risks, ranked and traced",
      "Test levels Six levels, static to acceptance",
      "Automation framework Playwright, page objects, lint rules",
      "Quality gates Eight gates before each deploy",
      "Test effectiveness Mutation score and dated results",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/this-site/risks/",
      "/this-site/levels/",
      "/this-site/framework/",
      "/this-site/pipeline/",
      "/this-site/results/",
    ]);
    // Both lines are the link's name, in the order they are read, so a
    // screen reader hears what the eye sees (Label in Name).
    expect(links[0]).toHaveAccessibleName(
      "Risk analysis Fifteen risks, ranked and traced",
    );
    // Each row's drawing, hidden from screen readers: the title and the
    // line say it in words. A page added without one would render nothing
    // here.
    links.forEach((link) => {
      const drawing = link.querySelector("svg");
      expect(drawing).not.toBeNull();
      expect(drawing).toHaveAttribute("aria-hidden", "true");
    });

    // The caption, the one thing the label no longer says: that the
    // strategy is this very site's. It stands over the links in the panel
    // and, in the phone menu, under the label, so the page holds both
    // (jsdom reads no media query, so each is in the tree here).
    const captions = screen.getAllByText("This site");
    expect(captions).toHaveLength(2);
    expect(
      captions[0].compareDocumentPosition(panel) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // A chosen page leaves the panel standing, as every link that loads a
    // document does: the copy the browser draws next has its menus shut
    // from the start (jsdom cannot follow a link, but the handler runs).
    fireEvent.click(links[0]);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  // The phone and tablet menu opens and closes the five itself since
  // 2026-12-17 (the user), where they stood open under a plain label from
  // 2026-12-13. jsdom reads no media query, so both controls are in the
  // tree here and the menu's is the second; CSS shows one per width, which
  // is why a role query finds one in a browser.
  it("opens and closes the pages in the phone menu, open on one of them", () => {
    const { unmount } = renderTopBar();
    // By its words, not its role: a role query here would have to take
    // hidden elements in, and jsdom computes no name for one.
    const menuToggle = screen.getAllByText("Test strategy")[1];

    // Shut on the homepage, so the menu is no longer than a screen.
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    expect(menuToggle).toHaveAttribute("aria-controls", "this-site-pages-menu");

    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(menuToggle);
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");

    // On one of the five it starts open, so a visitor who opens the menu
    // there sees at once which page he is reading.
    unmount();
    renderTopBar(false, false, "/this-site/results/");
    expect(screen.getAllByText("Test strategy")[1]).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  // On one of the five pages the panel marks the row being read, as the
  // list beside that page's parts does (2026-12-17, with the lines under
  // the titles): the panel opens with one row already filled.
  it("marks the page being read, and marks none on the homepage", () => {
    const { unmount } = renderTopBar(false, false, "/this-site/framework/");

    fireEvent.click(screen.getByRole("button", { name: "Test strategy" }));
    const marked = within(
      screen.getByRole("list", { name: "This site pages" }),
    ).getAllByRole("link", { current: "page" });
    expect(marked).toHaveLength(1);
    expect(marked[0]).toHaveAttribute("href", "/this-site/framework/");

    unmount();
    renderTopBar();
    fireEvent.click(screen.getByRole("button", { name: "Test strategy" }));
    expect(
      within(
        screen.getByRole("list", { name: "This site pages" }),
      ).queryAllByRole("link", { current: "page" }),
    ).toHaveLength(0);
  });

  // The user's ask on 2026-12-13: the pages open as the pointer reaches the
  // item, and he picks one. A mouse alone, since on a touch screen the tap
  // is a click, which toggles it.
  it("opens the pages when a mouse reaches the item, and closes on leaving", () => {
    renderTopBar();
    const toggle = screen.getByRole("button", { name: "Test strategy" });
    const item = toggle.closest("li") as HTMLElement;

    fireEvent.pointerEnter(item, { pointerType: "mouse" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerLeave(item, { pointerType: "mouse" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    // A finger on the item opens nothing: its tap is the click above.
    fireEvent.pointerEnter(item, { pointerType: "touch" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  // The pointer sliding off the item while the page is on its way would
  // otherwise start the panel's roll-up behind the wait, which is half the
  // stall the user saw: the click holds both menus still until the new
  // document arrives.
  it("keeps the panel still when the pointer leaves after a page is chosen", () => {
    renderTopBar();
    const toggle = screen.getByRole("button", { name: "Test strategy" });
    const item = toggle.closest("li") as HTMLElement;
    fireEvent.pointerEnter(item, { pointerType: "mouse" });

    fireEvent.click(
      within(
        screen.getByRole("list", { name: "This site pages" }),
      ).getAllByRole("link")[0],
    );
    fireEvent.pointerLeave(item, { pointerType: "mouse" });

    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("closes the pages panel on Escape, focus back on the item", () => {
    renderTopBar();
    const toggle = screen.getByRole("button", { name: "Test strategy" });
    fireEvent.click(toggle);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("closes the pages panel on a click outside the bar", () => {
    renderTopBar();
    const toggle = screen.getByRole("button", { name: "Test strategy" });
    fireEvent.click(toggle);

    fireEvent.pointerDown(document.body);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  // Off the homepage the section links are rewritten to "/#..." so they
  // lead back, but the pages' own links are already addresses of their own
  // and must stay as they are. The panel held "The case study" as a hash
  // link, which did need rewriting, until 2026-12-13.
  it("keeps the pages' own addresses from a page of its own", () => {
    renderTopBar(false);
    fireEvent.click(screen.getByRole("button", { name: "Test strategy" }));

    // The name is the title and the line under it since 2026-12-17, so the
    // row is found by the title it starts with.
    expect(
      screen.getByRole("link", { name: /^Risk analysis/ }),
    ).toHaveAttribute("href", "/this-site/risks/");
    expect(screen.queryByRole("link", { name: "The case study" })).toBeNull();
  });
});
