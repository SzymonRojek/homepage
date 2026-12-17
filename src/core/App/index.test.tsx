import { act, render } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { afterEach, describe, expect, it, vi } from "vitest";
import themeReducer, {
  darkSchemeQuery,
  selectDarkTheme,
} from "../../common/themeSlice";
import { themeLight } from "./theme";
import { App } from ".";

// The test is about the theme, not the page content: rendering the whole page
// in jsdom took over 5 s on a slow machine and inflated coverage.
vi.mock("../../features/Homepage", () => ({ Homepage: () => "homepage" }));
vi.mock("../../features/ThisSite", () => ({
  ThisSite: ({ index }: { index: number }) => `strategy page ${index}`,
}));
vi.mock("../../features/References", () => ({
  References: () => "references",
}));

type Listener = (event: MediaQueryListEvent) => void;

// The page listens on more than one query: the OS theme (useSystemTheme)
// and the three widths where the layout changes shape (useLayoutChange,
// since 2026-12-17). The listeners are kept by their query, since one
// variable held whichever registered last.
const widthQuery = `(max-width: ${themeLight.breakpoints.tabletVerticalMax}px)`;

const renderApp = (isDarkTheme: boolean, path?: string) => {
  const listeners = new Map<string, Listener>();
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: false,
      addEventListener: (_type: string, onChange: Listener) => {
        listeners.set(query, onChange);
      },
      removeEventListener: vi.fn(),
    })),
  );
  const store = configureStore({
    reducer: { theme: themeReducer },
    preloadedState: { theme: { isDarkTheme, hasUserChoice: false } },
  });

  const { container } = render(
    <Provider store={store}>
      <App path={path} />
    </Provider>,
  );

  const changeOsTheme = (isDark: boolean) =>
    act(() =>
      listeners.get(darkSchemeQuery)?.({
        matches: isDark,
      } as MediaQueryListEvent),
    );

  const crossLayoutWidth = () =>
    act(() => listeners.get(widthQuery)?.({} as MediaQueryListEvent));

  return { store, changeOsTheme, crossLayoutWidth, container };
};

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete document.documentElement.dataset.layoutChanging;
  });

  it("marks the document with the current theme", () => {
    renderApp(true);

    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("follows the OS theme and updates the document", () => {
    const { store, changeOsTheme } = renderApp(false);
    expect(document.documentElement.dataset.theme).toBe("light");

    changeOsTheme(true);

    expect(selectDarkTheme(store.getState())).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  // The guard is on the page and not only in the hook: crossing one of the
  // layout's widths turns every transition off for the frames the new
  // shape takes to paint, or the phone menu's own closing transition runs
  // as the hamburger arrives (the user, 2026-12-17).
  it("turns the page's transitions off while a layout width is crossed", () => {
    const { crossLayoutWidth } = renderApp(false);

    crossLayoutWidth();

    expect(document.documentElement.dataset.layoutChanging).toBe("");
  });

  it("draws the page the address names", () => {
    expect(renderApp(false).container).toHaveTextContent("homepage");
    expect(renderApp(false, "/references/").container).toHaveTextContent(
      "references",
    );
    expect(renderApp(false, "/this-site/levels/").container).toHaveTextContent(
      "strategy page 1",
    );
    // /this-site/ itself is a folder, not a page, since 2026-12-13: an
    // address the site writes no page for draws the homepage.
    expect(renderApp(false, "/this-site/").container).toHaveTextContent(
      "homepage",
    );
  });
});
