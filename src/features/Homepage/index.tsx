import { Container, SkipLink } from "./styled";
import { useInitialScroll } from "../../common/useInitialScroll";
import { TopBar } from "./TopBar";
import { MainHeader } from "./MainHeader";
import { Recommendations } from "./Recommendations";
import { HowITest } from "./HowITest";
import { HowIUseAI } from "./HowIUseAI";
import { Skills } from "./Skills";
import { Experience } from "./Experience";
import { Portfolio } from "./Portfolio";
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
          {/* It ends in a wave as the hero does, into Projects. */}
          <Wave at="ai" />

          <Portfolio />

          <Experience />
          {/* Experience ends in a wave too, into Skills. */}
          <Wave at="experience" />

          <Skills />

          <Recommendations />
        </Container>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
};
