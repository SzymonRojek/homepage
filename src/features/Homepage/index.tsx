import { Container, SkipLink } from "./styled";
import { useInitialScroll } from "../../common/useInitialScroll";
import { TopBar } from "./TopBar";
import { MainHeader } from "./MainHeader";
import { HowITest } from "./HowITest";
import { HowIUseAI } from "./HowIUseAI";
import { Skills } from "./Skills";
import { Experience } from "./Experience";
import { Footer } from "./Footer";

export const Homepage = () => {
  useInitialScroll();

  return (
    <>
      <SkipLink href="#main">Skip to content</SkipLink>
      {/* The band under it is a dark photograph since 2026-12-15, so the
          bar's own words stand white on it while it is bare, at the top of
          the page, and take their usual colours the moment it fills. */}
      <TopBar onDark />
      {/* The page's content, the hero first, so the skip link lands on the
          headline. It spans the window, as the hero's band does; the
          sections keep to the content column inside it. */}
      <main id="main" tabIndex={-1}>
        {/* The hero ends in a wave as it always has, but since 2026-12-15
            the swell lies inside its band, over the foot of the
            photograph: the picture runs on behind it and How I test's
            colour rises into it (MainHeader, Wave at="photo"). */}
        <MainHeader />
        <Container>
          <HowITest />

          {/* The photograph of the work itself opens How I use AI (the
              user, 2026-12-18): it stood between the two sections as a
              strip of its own from 2026-12-15, and it is in the same place
              on the page still, with that section's big line on it and a
              wave along its foot instead of a straight edge. */}
          <HowIUseAI />

          {/* Its band ends in a straight edge, with Experience's right
              under it (the user, 2026-12-18: "usun fale nad Financial data
              migration"). It had ended in a wave since 2026-11-29 – into
              Projects until 2026-12-13, into Experience after it – and the
              section took a wave of its own that morning, under the
              photograph it now opens on, so the two stood a section apart
              and the lower one said nothing the colours do not. */}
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
    </>
  );
};
