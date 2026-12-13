import { Container, SkipLink } from "./styled";
import { useInitialScroll } from "../../common/useInitialScroll";
import { TopBar } from "./TopBar";
import { MainHeader } from "./MainHeader";
import { HowITest } from "./HowITest";
import { HowIUseAI } from "./HowIUseAI";
import { Skills } from "./Skills";
import { Experience } from "./Experience";
import { Footer } from "./Footer";
import { BackToTop } from "./BackToTop";
import { Wave } from "./Wave";

export const Homepage = () => {
  useInitialScroll();

  return (
    <>
      <SkipLink href="#main">Skip to content</SkipLink>
      <TopBar />
      {/* The page's content, the hero first, so the skip link lands on the
          headline. It spans the window, as the hero's band does; the
          sections keep to the content column inside it. */}
      <main id="main" tabIndex={-1}>
        <MainHeader />
        {/* The hero ends in a wave, into the first section's band. It lies
            under the hero, not in it, so the photo still stands on the
            hero's own bottom edge and the top bar still knows where the hero
            ends. */}
        <Wave at="hero" />
        <Container>
          <HowITest />

          <HowIUseAI />
          {/* It ends in a wave as the hero does, into Experience: the "This
              site" section stood between them until 2026-12-13, when the
              user moved it to /this-site/, so the homepage is about the
              work and the site's own story lives on its own pages. */}
          <Wave at="ai" />

          <Experience />

          {/* Experience's band ends in a straight edge, with Skills a
              section's space under it: its wave went on 2026-12-13, at the
              user's word (it ended Experience from 2026-11-29, when he
              moved it there from under Skills).

              The page ends on Skills: the nine references were the last
              section until 2026-12-13, when the user moved them to
              /references/, so the footer's wave now rises from the page's
              own colour rather than from their band. `#references` is
              still that section's id, on its own page, so an old link
              lands on the homepage at the top. */}
          <Skills />
        </Container>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
};
