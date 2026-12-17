import { ThemeProvider } from "styled-components";
import { Normalize } from "styled-normalize";
import { GlobalStyle } from "./GlobalStyle";
import { themeLight, themeDark } from "./theme";
import { Homepage } from "../../features/Homepage";
import { ThisSite } from "../../features/ThisSite";
import { References } from "../../features/References";
import { routeFor } from "../routes";
import { useAppSelector } from "../hooks";
import { selectDarkTheme } from "../../common/themeSlice";
import { useSystemTheme } from "../../common/useSystemTheme";
import { useDocumentTheme } from "../../common/useDocumentTheme";
import { usePrerenderCleanup } from "../../common/usePrerenderCleanup";
import { useLayoutChange } from "../../common/useLayoutChange";
import { ErrorBoundary } from "../ErrorBoundary";

interface AppProps {
  // The address's path, which says which page to draw: the browser passes
  // its own (index.tsx), the build each page's (entry-server.tsx).
  path?: string;
}

export const App = ({ path = "/" }: AppProps) => {
  const route = routeFor(path);
  const isDarkTheme = useAppSelector(selectDarkTheme);
  useSystemTheme();
  useDocumentTheme(isDarkTheme);
  usePrerenderCleanup();
  useLayoutChange();

  return (
    <ThemeProvider theme={isDarkTheme ? themeDark : themeLight}>
      <Normalize />
      <GlobalStyle />
      <ErrorBoundary>
        {route.page === "home" ? (
          <Homepage />
        ) : route.page === "references" ? (
          <References />
        ) : (
          <ThisSite index={route.index} />
        )}
      </ErrorBoundary>
    </ThemeProvider>
  );
};
