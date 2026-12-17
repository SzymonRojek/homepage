import { useRef } from "react";
import { CopyEmail } from "./CopyEmail";
import { ScrollUp } from "./ScrollUp";
import { useTypewriter } from "../../../common/useTypewriter";
import { profile } from "../profile";
import { ThemeSwitch } from "../../../common/ThemeSwitch";
import { SocialIcons } from "./SocialIcons";
import { footerId, footerLinksId } from "./ids";
import {
  Wrapper,
  Wave,
  Inner,
  Letter,
  Heading,
  Message,
  Note,
  Bottom,
  Tools,
  Divider,
} from "./styled";

// The end of the page reads like a short note, not a contact form: the thanks
// on the left, my words about teamwork and the address on the right, as a
// button that copies it.
// LinkedIn, GitHub and the theme switch lead the line underneath, with the
// copyright between them and the scroll-up button in the corner.
// The heading, its last words in the accent, the word before them kept on
// their line: "Let’s ship something " and "that users can trust".
const [contactStart, contactEnd] = profile.contactHeading.split(
  profile.contactHighlight,
);
const contactWords = contactStart.trimEnd().split(" ");
const contactJoin = contactWords.pop();
const contactLead = `${contactWords.join(" ")} `;

// No prop since 2026-12-13: every page of the site now ends on the page's
// own colour, so the wave into the footer rises from the same colour
// everywhere (`onHomepage` chose between two places while the homepage
// ended on the References band).
export const Footer = () => {
  // "is tested", typed and deleted in the place of "users can trust", then
  // those typed, each time the footer comes into view.
  const ending = useRef<HTMLElement>(null);
  useTypewriter(ending, profile.contactSteps);

  return (
    <Wrapper id={footerId}>
      {/* The block above dipping into the footer as a wave. */}
      <Wave at="footer" />
      <Inner>
        <Letter aria-labelledby="contact">
          <Heading id="contact">
            {contactLead}
            {/* One string, not a word and a space as two children: React
                parts two text nodes with an empty comment in the HTML it
                builds, which then shows in the page's source. */}
            <span>
              {`${contactJoin} `}
              <em ref={ending}>{profile.contactHighlight}</em>
            </span>
            {contactEnd}
          </Heading>
          <Message>
            <Note>{profile.teamNote}</Note>
            <CopyEmail />
          </Message>
        </Letter>
        <Bottom id={footerLinksId}>
          <Tools>
            <SocialIcons />
            <Divider aria-hidden="true" />
            <ThemeSwitch />
          </Tools>
          {/* The static copy of the page carries the build's year. Should a
            visit fall in a new year before the next deploy, React keeps that
            year instead of failing to take the copy over. */}
          <p suppressHydrationWarning>
            {`All Rights © ${profile.name} ${new Date().getFullYear()}`}
          </p>
          <ScrollUp />
        </Bottom>
      </Inner>
    </Wrapper>
  );
};
