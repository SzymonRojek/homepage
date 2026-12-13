import { SkipLink } from "../Homepage/styled";
import { TopBar } from "../Homepage/TopBar";
import { Footer } from "../Homepage/Footer";
import { BackToTop } from "../Homepage/BackToTop";
import { Wave } from "../Homepage/Wave";
import { Recommendations } from "../Homepage/Recommendations";
import {
  recommendationsLead,
  recommendationsTitle,
} from "../Homepage/recommendationsData";
import { BigLineMark } from "../Homepage/Section";
import { Body, Intro, IntroInner, Lead, Title } from "../Page/styled";

// The nine references, a page of their own since 2026-12-13, at the user's
// word: they were the homepage's last section until then. In the top bar
// "References" now stands in the group that leads off the homepage, beside
// "Test strategy", rather than among the links that scroll within it.
//
// The page wears the same shell as the strategy's pages (features/Page):
// the homepage's header, an opening band in the hero's style ending in its
// wave, and the footer. The section itself is unchanged but for what it has
// no use for here: its big line, which is this page's h1, and the "Show all
// references" button, since a page about the references shows all nine.
//
// No small line over the heading: "References" stood there, in the hero's
// style, for an hour on 2026-12-13, and the user had it taken out — the
// heading says what the page is, and the word was already its name in the
// top bar, the title and the breadcrumbs. The two sentences under it say
// who wrote them, which is the one thing the cards don't say at a glance.
export const References = () => (
  <>
    <SkipLink href="#main">Skip to content</SkipLink>
    <TopBar onHomepage={false} />
    <main id="main" tabIndex={-1}>
      <Intro id="top" aria-labelledby="page-heading">
        <IntroInner>
          {/* The section's big line, word for word, as the page's heading:
              the number is counted from the list, so it stays true when one
              is added. */}
          <Title id="page-heading">
            {recommendationsTitle.start}
            <BigLineMark>{recommendationsTitle.highlight}</BigLineMark>
          </Title>
          <Lead>{recommendationsLead}</Lead>
        </IntroInner>
      </Intro>
      <Wave at="hero" />

      {/* $flush: the section brings the page's own rhythm with it. */}
      <Body $flush>
        <Recommendations />
      </Body>
    </main>
    <Footer />
    <BackToTop />
  </>
);
