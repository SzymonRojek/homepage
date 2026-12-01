import { useEffect, useRef, useState } from "react";
import { profile } from "../profile";
import { useBarState } from "./useBarState";
import {
  Bar,
  Inner,
  Brand,
  Wordmark,
  Nav,
  NavList,
  NavLink,
  MenuFooter,
  ContactLink,
  MenuButton,
  MenuIcon,
} from "./styled";

// Each href points to the id of a section heading.
const navLinks = [
  { href: "#how-i-test", label: "How I test" },
  { href: "#how-i-use-ai", label: "AI" },
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  // Added on 2026-11-21: "does he have X?" is answered in Skills, and it was
  // the one section the bar could not reach.
  { href: "#skills", label: "Skills" },
  { href: "#references", label: "References" },
];

// The header, after the reference page's (findfusion.org.uk): a strip
// across the window with the wordmark on the left and, on wide screens,
// "Let’s talk" over the section links on the right. At the top of the page it
// has no fill; scrolling down slides all of it away, and scrolling back up
// brings the same header back on a filled strip. On phones and tablets it is
// one filled row, the wordmark and a square menu button, and the links and
// "Let’s talk" move into a panel across the window under it: the links, then
// "Let’s talk". It scrolls to the contact card at the
// end of the page, like the section links: it is a way to the contact, not
// the contact itself. The footer shows the address and copies it on a click.
// The theme switch is in the footer.
export const TopBar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { state: scrollState, smooth, filled: scrollFilled } = useBarState();
  // An open menu keeps the bar raised and in sight.
  const state = menuOpen ? "raised" : scrollState;
  const filled = menuOpen || scrollFilled;
  const barRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // An open menu closes on Escape (focus goes back to the button) and on a
  // click or tap outside the bar.
  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  return (
    <Bar ref={barRef} $state={state} $smooth={smooth} $filled={filled}>
      <Inner>
        {/* The wordmark is a drawing, so the link carries my name itself and
            the drawing is hidden from screen readers: one name, read once. */}
        <Brand href="#top" title="Back to top" aria-label={profile.name}>
          <Wordmark aria-hidden="true" focusable="false" />
        </Brand>
        <Nav id="site-menu" aria-label="Sections" $open={menuOpen}>
          <NavList>
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <NavLink href={href} onClick={() => setMenuOpen(false)}>
                  {label}
                </NavLink>
              </li>
            ))}
          </NavList>
          <MenuFooter>
            <ContactLink href="#contact" onClick={() => setMenuOpen(false)}>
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
