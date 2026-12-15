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
import { Body } from "../Page/styled";
import { referencesPhoto } from "./photo";
import photo from "./me-references.webp";
import { Inner, Lead, PhotoBand, Scrim, Shot, Title } from "./styled";

// The nine references, a page of their own since 2026-12-13, at the user's
// word: they were the homepage's last section until then. In the top bar
// "References" now stands in the group that leads off the homepage, beside
// "Test strategy", rather than among the links that scroll within it.
//
// The page wears the shell the strategy's pages wear (features/Page) but
// for its opening, which since 2026-12-15 is a photograph (the user, after
// terraquest.co.uk): the band is the picture, a Plum Noir veil over it and
// the heading in white, and it still ends in the hero's wave – the page's
// own colour rising into the photograph along the same swell.
//
// No small line over the heading: "References" stood there, in the hero's
// style, for an hour on 2026-12-13, and the user had it taken out — the
// heading says what the page is, and the word was already its name in the
// top bar, the title and the breadcrumbs. The sentence under it says who
// wrote them, which is the one thing the cards don't say at a glance.
export const References = () => (
  <>
    <SkipLink href="#main">Skip to content</SkipLink>
    {/* The band under the header is a dark photograph, so the bar's words
        take their dark-block colours while it stands bare on it. */}
    <TopBar onHomepage={false} onPhoto />
    <main id="main" tabIndex={-1}>
      <PhotoBand id="top" aria-labelledby="page-heading">
        {/* The page's largest paint: fetched ahead of everything else, and
            React writes the preload for the <head> from it. Its own
            proportions are on the element, so the band keeps its room while
            the picture is on its way. */}
        <Shot
          src={photo}
          alt={referencesPhoto.alt}
          width={1248}
          height={831}
          fetchPriority="high"
          draggable={false}
        />
        <Scrim aria-hidden="true" />
        <Inner>
          {/* The section's big line, word for word, as the page's heading:
              the number is counted from the list, so it stays true when one
              is added. */}
          <Title id="page-heading">
            {recommendationsTitle.start}
            <BigLineMark>{recommendationsTitle.highlight}</BigLineMark>
          </Title>
          <Lead>{recommendationsLead}</Lead>
        </Inner>
        {/* Inside the band, over the picture's foot: its strip carries no
            colour of its own, so the photograph runs on under the swell. */}
        <Wave at="photo" />
      </PhotoBand>

      {/* $flush: the section brings the page's own rhythm with it. */}
      <Body $flush>
        <Recommendations />
      </Body>
    </main>
    <Footer />
    <BackToTop />
  </>
);
