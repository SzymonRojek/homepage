import { useEffect, useRef, useState, type MouseEvent } from "react";
import { profile } from "../profile";
import { processPages } from "../../ThisSite/pagesData";
import { pagePath } from "../../ThisSite/routes";
import { referencesPath } from "../../../core/routes";
import RisksIcon from "./icons/risks.svg?react";
import LevelsIcon from "./icons/levels.svg?react";
import FrameworkIcon from "./icons/framework.svg?react";
import PipelineIcon from "./icons/pipeline.svg?react";
import ResultsIcon from "./icons/results.svg?react";
import {
  Bar,
  Inner,
  Brand,
  Wordmark,
  Nav,
  MenuSheet,
  NavList,
  NavItem,
  NavLink,
  MenuFooter,
  ContactLink,
  MenuButton,
  MenuIcon,
  SiteItem,
  SiteRow,
  SiteToggle,
  SiteMenuToggle,
  SiteCaption,
  SiteMenuCaption,
  SiteChevronIcon,
  SitePanel,
  SitePanelSheet,
  SitePanelList,
  SitePanelLink,
  SitePanelIcon,
  SitePanelTitle,
  SitePanelLine,
  SiteSubSheet,
  SiteSubList,
} from "./styled";

// Two groups since 2026-12-13, the user's pick: four links that scroll
// within the homepage, then what leads away from it, parted by a gap and a
// hairline (`away` marks where the second group starts). The first four are
// one argument, read in order; References and the test strategy are
// evidence a visitor goes and checks, so a click there loads a page rather
// than moving the page under them. Both stand last for that reason, "Test
// strategy" at the very end as the one item that opens rather than
// navigates.
const navLinks = [
  { href: "#how-i-test", label: "How I test" },
  { href: "#how-i-use-ai", label: "AI" },
  { href: "#experience", label: "Experience" },
  // Added on 2026-11-21: "does he have X?" is answered in Skills, and it was
  // the one section the bar could not reach.
  { href: "#skills", label: "Skills" },
  // The nine references were the homepage's last section until 2026-12-13;
  // the "This site" section left the homepage the same day.
  { href: referencesPath, label: "References", away: true },
];

// The item after them leads nowhere itself: the test strategy's five pages
// stand under it and the visitor picks one. It read "This site" from
// 2026-12-11 until 2026-12-13, when the user asked for a name that says
// what the pages hold: "Test strategy" is the term a QA reader looks for,
// and it matches the pages' own small line ("Test strategy · 02 / 05"),
// their breadcrumbs and their titles. What the strategy is about is said
// under it instead, as a quiet caption (his pick of two shapes, so the row
// of links stays one line tall and the bar keeps its rhythm): the caption
// stands over the five pages inside the panel on wide screens, and in the
// phone menu, where there is no panel, under the label itself.
const siteLabel = "Test strategy";
const siteCaption = "This site";

// The small drawing beside each page in the panel (2026-12-17), by the
// page's own slug, so the data file carries words alone: a risk matrix
// with its worst cell marked, the test pyramid, a browser window with a
// run button, a line through three gates, and the results as bars. They
// are drawn as How I test's four are - 34 units, a 1.6 stroke, one part in
// the accent - since that is the one place on the site with drawings, and
// they are the exception that rule names, not a new pattern.
const pageIcons = {
  risks: RisksIcon,
  levels: LevelsIcon,
  framework: FrameworkIcon,
  pipeline: PipelineIcon,
  results: ResultsIcon,
} as const;

// The pages under "Test strategy" (the user's ask, 2026-12-13): the test
// strategy's five. On wide screens they stand on a panel that opens when
// the pointer reaches the item and closes when it leaves, and a click or
// Enter opens it too, for the keyboard and for touch; in the phone and
// tablet menu they are simply listed under the label, so nothing there
// toggles. Three things went during that day, each at the user's word:
// "The case study", which led to `/this-site/#case-study-homepage` above a
// hairline, the numbers in front of the titles (`SubNumber`), so these
// read as ordinary menu links, and then the hub page itself, which is why
// the label is no longer a link.
//
// **Since 2026-12-17 a panel row carries a drawing, the title and a line
// of what the page holds** (the user, after terraquest.co.uk): the title
// alone said which page, never which of the five answers the question the
// visitor came with. The line is the page's own `menuLine`, three to five
// words; the phone menu keeps the plain links, where there is no room for
// a second line and the pages already stand open.
const pageLinks = processPages.map(({ slug, title, menuLine }) => ({
  href: pagePath(slug),
  label: title,
  line: menuLine,
  Icon: pageIcons[slug as keyof typeof pageIcons],
}));

// The header, after the reference page's (findfusion.org.uk): a strip
// across the window with the wordmark on the left and, on wide screens,
// "Let’s talk" over the section links on the right. **It sits at the very
// top of the page and stays there** (the user, 2026-12-16): it has no fill
// of its own, it does not follow the window, and scrolling neither moves it
// nor brings anything of it back – the page simply scrolls past it. On
// phones and tablets it is one row, the wordmark and a square menu button,
// and the links and "Let’s talk" move into a panel across the window under
// it: the links, then "Let’s talk". It scrolls to the contact card at the
// end of the page, like the section links: it is a way to the contact, not
// the contact itself. The footer shows the address and copies it on a
// click. The theme switch is in the footer.
// On the test strategy's pages (onHomepage false) the same header leads
// back: the wordmark to the homepage and each section link to its section
// there. "Let’s talk" stays on the page, as every page ends on the footer.
// Where the band under it is dark (onDark: the homepage's hero and the
// references page, both photographs under a Plum Noir veil, and since
// 2026-12-17 the strategy pages' opening band, which the user had made
// dark in both themes), the wordmark, the links and the "Test strategy"
// item take their dark-block colours: white words with Wasabi under the
// pointer, as every dark block on the site has them. Nothing takes that
// off them, the strip having no fill of its own at all. It was named for
// the photograph it was built for (onPhoto, data-on-photo) until the band
// joined them.
// `currentPath` is the address of the page being shown, where that page is
// one of the test strategy's five: the panel marks its row, as the list
// beside the pages themselves does. The homepage and the references page
// pass none, so no row is marked there.
interface TopBarProps {
  onHomepage?: boolean;
  onDark?: boolean;
  currentPath?: string;
}

export const TopBar = ({
  onHomepage = true,
  onDark = false,
  currentPath,
}: TopBarProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  // The pages under "Test strategy", open on the item (wide screens only).
  const [siteOpen, setSiteOpen] = useState(false);
  // The same five in the phone and tablet menu, which open and close there
  // too since 2026-12-17 (the user). They start open on one of those pages,
  // so a visitor who opens the menu sees at once which of the five he is
  // reading; everywhere else they start closed and the menu stays short.
  // `currentPath` is a prop, so the build's copy and the first render agree.
  const [subOpen, setSubOpen] = useState(
    pageLinks.some(({ href }) => href === currentPath),
  );
  const barRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const siteButtonRef = useRef<HTMLButtonElement>(null);

  // An open menu closes on Escape (focus goes back to its button) and on a
  // click or tap outside the bar; the pages panel follows the same rules.
  useEffect(() => {
    if (!menuOpen && !siteOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      if (siteOpen) {
        setSiteOpen(false);
        siteButtonRef.current?.focus();
      }
      if (menuOpen) {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        setSiteOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen, siteOpen]);

  // **A link that loads another page leaves the navigation exactly as it
  // is** (the user, 2026-12-17: the menu rolled half way up and hung there
  // while the page loaded, on the phone and on the panel alike). Closing
  // takes 0.35 s and the browser takes its own time over a new document,
  // so the two ran one over the other and the navigation looked stuck.
  // Only a link that moves the page the visitor is already on - a hash on
  // this page - closes anything; a page link is followed with nothing
  // moving at all, and the copy the browser draws next has its menus shut
  // from the start. `leaving` holds them still until it arrives: a pointer
  // sliding off the item while the page is on its way would otherwise
  // start the panel's roll-up behind the wait.
  const leaving = useRef(false);

  const closeMenus = () => {
    if (leaving.current) {
      return;
    }
    setMenuOpen(false);
    setSiteOpen(false);
  };

  // The panel alone, when the pointer leaves the item it hangs from.
  const closeSitePanel = () => {
    if (!leaving.current) {
      setSiteOpen(false);
    }
  };

  // What a click on a link does to the menus, by where the link leads. One
  // handler for every link, which reads its own href from the element it is
  // on, rather than a handler built per link: a factory called in the JSX
  // runs during render, and react-hooks/refs fails lint on a ref read from
  // there, since a ref read while rendering is one React cannot see.
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    // A click that opens the link somewhere else - a new tab, a new window
    // - leaves this page standing, so the menus are neither closed nor
    // held: the visitor is still here, and may well pick a second page.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (event.currentTarget.getAttribute("href")?.startsWith("#")) {
      closeMenus();
      return;
    }
    leaving.current = true;
  };

  // One row of the sub-navigation: the page's drawing, its title and the
  // line of what it holds, marked when it is the page being read. The same
  // row stands in the panel on wide screens and in the block under the
  // label in the phone menu, so the five are met the same way at every
  // width (2026-12-17).
  const pageRow = ({ href, label, line, Icon }: (typeof pageLinks)[number]) => (
    <li key={href}>
      <SitePanelLink
        href={href}
        onClick={follow}
        aria-current={href === currentPath ? "page" : undefined}
      >
        <SitePanelIcon aria-hidden="true">
          <Icon focusable="false" />
        </SitePanelIcon>
        {/* The space is written out: jsdom joins two spans with none, so
            the link's name would read "Risk analysisFifteen risks". */}
        <SitePanelTitle>{label}</SitePanelTitle>{" "}
        <SitePanelLine>{line}</SitePanelLine>
      </SitePanelLink>
    </li>
  );
  // Back to the top of the homepage, or back to the homepage itself.
  const brandHref = onHomepage ? "#top" : "/";

  // A hash link stays a hash on the homepage and leads back to it elsewhere.
  const onPage = (href: string) =>
    onHomepage || !href.startsWith("#") ? href : `/${href}`;

  return (
    <Bar
      ref={barRef}
      // Read by the bar's own words, which turn white on the photograph
      // (TopBar/styled.ts). It is on the element rather than a prop on each
      // of them, so one mark carries the state the build's copy renders and
      // the browser's first render agrees with. Nothing takes it off any
      // more: the bar has no fill in any state since 2026-12-16, the phone
      // menu's included, so where the band under it is a photograph its
      // words are white throughout.
      data-on-dark={onDark ? "" : undefined}
    >
      <Inner>
        {/* The wordmark is a drawing, so the link carries my name itself and
            the drawing is hidden from screen readers: one name, read once. */}
        <Brand
          href={brandHref}
          title={onHomepage ? "Back to top" : "Homepage"}
          aria-label={profile.name}
          /* On the homepage it takes the visitor to the top, so the phone
             menu goes with it (the user, 2026-12-17); off the homepage it
             loads a page, and the menu is left standing as every page link
             leaves it. */
          onClick={follow}
        >
          <Wordmark aria-hidden="true" focusable="false" />
        </Brand>
        <Nav id="site-menu" aria-label="Sections" $open={menuOpen}>
          {/* The panel that slides down from under the bar with the links
              on it. Nothing at all on wide screens (display: contents). */}
          <MenuSheet $open={menuOpen}>
            <NavList>
              {navLinks.map(({ href, label, away }) => (
                <NavItem key={href} $parted={away}>
                  <NavLink href={onPage(href)} onClick={follow}>
                    {label}
                  </NavLink>
                </NavItem>
              ))}
              {/* The pointer opens it and leaving closes it again (a mouse
                alone: a tap is a click, which toggles). The panel bridges
                the gap under the item itself, so crossing it does not shut
                the panel. */}
              <SiteItem
                onPointerEnter={(event) =>
                  event.pointerType === "mouse" && setSiteOpen(true)
                }
                onPointerLeave={(event) =>
                  event.pointerType === "mouse" && closeSitePanel()
                }
              >
                <SiteRow>
                  {/* Wide screens: the one control in the bar that opens
                    instead of leading somewhere, since the pages are where
                    a visitor goes. */}
                  <SiteToggle
                    ref={siteButtonRef}
                    type="button"
                    aria-expanded={siteOpen}
                    aria-controls="this-site-pages"
                    /* A mouse is already over the item when it clicks, so the
                     pointer has opened the panel: a plain toggle here shut
                     it again, which read as a control that does nothing. A
                     click with a pointer behind it (detail 1 and up) leaves
                     it open — leaving the item, Escape, a click outside or
                     a chosen page close it — while Enter and Space, which
                     fire a click with no pointer and no hover, still
                     toggle. */
                    onClick={({ detail }) =>
                      setSiteOpen((open) => (detail === 0 ? !open : true))
                    }
                  >
                    {siteLabel}
                    <SiteChevronIcon
                      aria-hidden="true"
                      focusable="false"
                      $open={siteOpen}
                    />
                  </SiteToggle>
                  {/* The phone and tablet menu, where there is no panel: the
                    same words open and close the five under them, with the
                    caption between. They were a plain label over five links
                    always in sight until 2026-12-17. */}
                  <SiteMenuToggle
                    type="button"
                    aria-expanded={subOpen}
                    aria-controls="this-site-pages-menu"
                    onClick={() => setSubOpen((open) => !open)}
                  >
                    {siteLabel}
                    <SiteChevronIcon
                      aria-hidden="true"
                      focusable="false"
                      $open={subOpen}
                    />
                  </SiteMenuToggle>
                  <SiteMenuCaption>{siteCaption}</SiteMenuCaption>
                </SiteRow>
                {/* The panel's list is named from the caption, not the
                  label: the strategy pages' own side nav is already "Test
                  strategy pages", and two lists of one name would leave a
                  screen reader, and a test, unable to tell them apart. */}
                <SitePanel id="this-site-pages" $open={siteOpen}>
                  <SitePanelSheet>
                    <SiteCaption>{siteCaption}</SiteCaption>
                    {/* The page being read is marked, as the list beside
                      those pages marks it: one row stands filled, with a
                      bar of the accent down its left edge, which is the
                      first thing the eye lands on. aria-current says the
                      same in words. */}
                    <SitePanelList aria-label={`${siteCaption} pages`}>
                      {pageLinks.map(pageRow)}
                    </SitePanelList>
                  </SitePanelSheet>
                </SitePanel>
                <SiteSubSheet id="this-site-pages-menu" $open={subOpen}>
                  <SiteSubList>{pageLinks.map(pageRow)}</SiteSubList>
                </SiteSubSheet>
              </SiteItem>
            </NavList>
            <MenuFooter>
              <ContactLink href="#contact" onClick={follow}>
                Let’s talk
              </ContactLink>
            </MenuFooter>
          </MenuSheet>
        </Nav>
        <MenuButton
          ref={buttonRef}
          type="button"
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MenuIcon $open={menuOpen} aria-hidden="true">
            <span />
            <span />
            <span />
          </MenuIcon>
        </MenuButton>
      </Inner>
    </Bar>
  );
};
