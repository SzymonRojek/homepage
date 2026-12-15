import { useEffect, useRef, useState } from "react";
import { profile } from "../profile";
import { processPages } from "../../ThisSite/pagesData";
import { pagePath } from "../../ThisSite/routes";
import { referencesPath } from "../../../core/routes";
import { useBarState } from "./useBarState";
import {
  Bar,
  Inner,
  Brand,
  Wordmark,
  Nav,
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
  SiteLabel,
  SiteCaption,
  SiteMenuCaption,
  SiteChevronIcon,
  SitePanel,
  SitePanelList,
  SitePanelLink,
  SiteSubList,
  SiteSubLink,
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

// The pages under "Test strategy" (the user's ask, 2026-12-13): the test
// strategy's five, as plain links. On wide screens they stand on a panel
// that opens when the pointer reaches the item and closes when it leaves,
// and a click or Enter opens it too, for the keyboard and for touch; in the
// phone and tablet menu they are simply listed under the label, so nothing
// there toggles. Three things went during that day, each at the user's
// word: "The case study", which led to `/this-site/#case-study-homepage`
// above a hairline, the numbers in front of the titles (`SubNumber`), so
// these read as ordinary menu links, and then the hub page itself, which
// is why the label is no longer a link.
const pageLinks = processPages.map(({ slug, title }) => ({
  href: pagePath(slug),
  label: title,
}));

// The header, after the reference page's (findfusion.org.uk): a strip
// across the window with the wordmark on the left and, on wide screens,
// "Let’s talk" over the section links on the right. At the top of the page it
// has no fill; scrolling down slides all of it away, and scrolling back up
// brings it back on a filled strip. On phones and tablets it is one row, the
// wordmark and a square menu button, and the links and "Let’s talk" move into
// a panel across the window under it: the links, then "Let’s talk". It
// scrolls to the contact card at the end of the page, like the section
// links: it is a way to the contact, not the contact itself. The footer
// shows the address and copies it on a click. The theme switch is in the
// footer.
// On the test strategy's pages (onHomepage false) the same header leads
// back: the wordmark to the homepage and each section link to its section
// there. "Let’s talk" stays on the page, as every page ends on the footer.
// On the references page (onPhoto) the band under it is a dark photograph,
// so while the bar stands bare on it the wordmark, the links and the
// "Test strategy" item take their dark-block colours: white words with
// Wasabi under the pointer, as every dark block on the site has them. The
// moment it fills, at the first step down the page, it is the light strip
// it is everywhere else, so the change belongs to the bare state alone.
interface TopBarProps {
  onHomepage?: boolean;
  onPhoto?: boolean;
}

export const TopBar = ({ onHomepage = true, onPhoto = false }: TopBarProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  // The pages under "Test strategy", open on the item (wide screens only).
  const [siteOpen, setSiteOpen] = useState(false);
  const { state: scrollState, smooth, filled: scrollFilled } = useBarState();
  // An open menu, either one, keeps the bar raised and in sight.
  const state = menuOpen || siteOpen ? "raised" : scrollState;
  // The fill says the page has moved, and nothing else: the phone menu
  // takes it because a tap asked for it, and the pages panel does not,
  // since the pointer opens that one. It did until 2026-12-13, when the
  // user saw the header fill as his mouse crossed one of six links while
  // the page stood at the top, where the bar is bare: the other five do
  // nothing to it, and the fill is for the hero's text passing under the
  // bar, not for a hover. The panel needs no help from the bar — it has
  // the bar's own colour, a hairline and its shadow, and floats 16px clear
  // of the strip — and the open panel still keeps the bar from sliding
  // away, through `state` above. The strip's own clicks go with the fill
  // (pointer-events in styled.ts), so at the top they pass through to the
  // hero as they did before the panel existed; the Nav takes its own.
  const filled = menuOpen || scrollFilled;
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

  const closeMenus = () => {
    setMenuOpen(false);
    setSiteOpen(false);
  };
  // A hash link stays a hash on the homepage and leads back to it elsewhere.
  const onPage = (href: string) =>
    onHomepage || !href.startsWith("#") ? href : `/${href}`;

  return (
    <Bar
      ref={barRef}
      $state={state}
      $smooth={smooth}
      $filled={filled}
      // Read by the bar's own words, which turn white on the photograph
      // (TopBar/styled.ts). It is on the element rather than a prop on each
      // of them, so one mark carries the state the build's copy renders and
      // the browser's first render agrees with.
      data-on-photo={onPhoto && !filled ? "" : undefined}
    >
      <Inner>
        {/* The wordmark is a drawing, so the link carries my name itself and
            the drawing is hidden from screen readers: one name, read once. */}
        <Brand
          href={onHomepage ? "#top" : "/"}
          title={onHomepage ? "Back to top" : "Homepage"}
          aria-label={profile.name}
        >
          <Wordmark aria-hidden="true" focusable="false" />
        </Brand>
        <Nav id="site-menu" aria-label="Sections" $open={menuOpen}>
          <NavList>
            {navLinks.map(({ href, label, away }) => (
              <NavItem key={href} $parted={away}>
                <NavLink href={onPage(href)} onClick={closeMenus}>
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
                event.pointerType === "mouse" && setSiteOpen(false)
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
                {/* The phone and tablet menu: a plain label over the five
                    links, nothing to press, with the caption under it. */}
                <SiteLabel>{siteLabel}</SiteLabel>
                <SiteMenuCaption>{siteCaption}</SiteMenuCaption>
              </SiteRow>
              {/* The panel's list is named from the caption, not the
                  label: the strategy pages' own side nav is already "Test
                  strategy pages", and two lists of one name would leave a
                  screen reader, and a test, unable to tell them apart. */}
              <SitePanel id="this-site-pages" $open={siteOpen}>
                <SiteCaption>{siteCaption}</SiteCaption>
                <SitePanelList aria-label={`${siteCaption} pages`}>
                  {pageLinks.map(({ href: pageHref, label: title }) => (
                    <li key={pageHref}>
                      <SitePanelLink href={pageHref} onClick={closeMenus}>
                        {title}
                      </SitePanelLink>
                    </li>
                  ))}
                </SitePanelList>
              </SitePanel>
              <SiteSubList>
                {pageLinks.map(({ href: pageHref, label: title }) => (
                  <li key={pageHref}>
                    <SiteSubLink href={pageHref} onClick={closeMenus}>
                      {title}
                    </SiteSubLink>
                  </li>
                ))}
              </SiteSubList>
            </SiteItem>
          </NavList>
          <MenuFooter>
            <ContactLink href="#contact" onClick={closeMenus}>
              Let’s talk
            </ContactLink>
          </MenuFooter>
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
