import { useRef } from "react";
import { SkipLink } from "../Homepage/styled";
import { TopBar } from "../Homepage/TopBar";
import { Wave } from "../Homepage/Wave";
import { Footer } from "../Homepage/Footer";
import { BackToTop } from "../Homepage/BackToTop";
import { useDecode } from "../../common/useDecode";
import { hub, processPages } from "./pagesData";
import { pageNumber, pagePath } from "./routes";
import { Blocks } from "./Blocks";
import { Inline } from "./Blocks/Inline";
import { Body, Eyebrow, Intro, IntroInner, Lead, Title } from "../Page/styled";
import {
  Article,
  Layout,
  PartHeading,
  PartSection,
  StepLink,
  StepList,
  StepNav,
  StepNavTitle,
  StepNumber,
} from "./styled";

interface ThisSiteProps {
  // The page in processPages.
  index: number;
}

// A page of the test strategy: the homepage's header and footer round an
// opening band with the page's heading, then the list of pages beside the
// page's parts. On desktops that list is the way on and back (an end band of
// previous/next cards with a "last read through" line stood under the parts
// until 2026-12-13, when the user had it removed); up to 991px it is hidden
// and the top bar's menu, which holds the same five links open, is the way
// between the pages. The top bar's section links lead back to the
// homepage.
//
// There is no hub page since 2026-12-13, at the user's word: /this-site/
// held one from 2026-12-11, with this site's case study on it from that
// morning, and he had the page itself removed — the top bar's "Test
// strategy" item opens the five pages and a visitor picks one. The case study and the
// "Code" link went with it, for now, and so did the hero line, the opening
// paragraph and the list of pages with their summaries (all in git
// history).
export const ThisSite = ({ index }: ThisSiteProps) => {
  const page = processPages[index];
  // The strategy's name and this page's number, the order the work happens
  // in. It decodes into place as the page opens, as the hero's line does
  // (the user, 2026-12-15).
  const strategyLine = `Test strategy · ${pageNumber(index)} / ${pageNumber(
    processPages.length - 1,
  )}`;
  const eyebrow = useRef<HTMLParagraphElement>(null);
  useDecode(eyebrow);

  return (
    <>
      <SkipLink href="#main">Skip to content</SkipLink>
      {/* The panel under "Test strategy" marks the page being read, as
          the list beside the parts does (2026-12-17). */}
      <TopBar onHomepage={false} onDark currentPath={pagePath(page.slug)} />
      <main id="main" tabIndex={-1}>
        <Intro id="top" aria-labelledby="page-heading">
          <IntroInner>
            <Eyebrow ref={eyebrow}>{strategyLine}</Eyebrow>
            <Title id="page-heading">{page.title}</Title>
            <Lead>
              <Inline text={page.intro} />
            </Lead>
          </IntroInner>
        </Intro>
        <Wave at="hero" />

        <Body>
          <Layout>
            {/* The pages, with the open one marked: the way on and back now
                that no hub stands over them, on desktops alone. Its title is
                plain text, not a link, since there is no page to lead to. */}
            <StepNav aria-label="Test strategy pages">
              <StepNavTitle>{hub.title}</StepNavTitle>
              <StepList>
                {processPages.map(({ slug, title }, step) => (
                  <li key={slug}>
                    <StepLink
                      href={pagePath(slug)}
                      aria-current={step === index ? "page" : undefined}
                    >
                      <StepNumber aria-hidden="true">
                        {pageNumber(step)}
                      </StepNumber>
                      <span>{title}</span>
                    </StepLink>
                  </li>
                ))}
              </StepList>
            </StepNav>
            <Article aria-labelledby="page-heading">
              {page.parts.map(({ id, heading, blocks }) => (
                <PartSection key={id}>
                  <PartHeading id={id}>{heading}</PartHeading>
                  <Blocks blocks={blocks} labelledBy={id} />
                </PartSection>
              ))}
            </Article>
          </Layout>
        </Body>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
};
