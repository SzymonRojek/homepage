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
      <MainHeader />
      {/* The hero ends in a wave, into the first section's band. It lies
          under the header, not in it, so the photo still stands on the
          hero's own bottom edge and the top bar still knows where the hero
          ends. */}
      <Wave at="hero" />
      <Container>
        <main id="main" tabIndex={-1}>
          <HowITest />

          <HowIUseAI />
          {/* It ends in a wave as the hero does, into Projects. */}
          <Wave at="ai" />

          <Portfolio />

          <Experience />

          <Skills />
          {/* Skills ends in a wave too, into the References band. */}
          <Wave at="skills" />

          <Recommendations />
        </main>
      </Container>
      <Footer />
      <BackToTop />
    </>
  );
};
