import type { Recommendation } from "../recommendationsData";
import { Byline } from "./Byline";
import { LeadFigure, LeadQuote, QuoteMark } from "./styled";

// The apostrophes as a typesetter sets them: LinkedIn keeps the typewriter
// one ("I'd"), which looks careless at this size. The words don't change.
const typeset = (text: string) => text.replace(/'/g, "’");

// The one quote the section opens on, set as a person's words rather than
// a banner: in a book face, in italic, between real quotation marks (the
// opening one hung in the margin, so the words keep the page's left edge),
// in the headings' ink with no colour on any word (a mint highlighter
// under the key phrase was taken off at the user's word). No button of its
// own: the writer's whole text is in his card, under another line of
// his. The name is signed under
// the words.
interface LeadProps {
  recommendation: Recommendation;
  // The words shown large: a line of the writer's full text, not his
  // card's pull-quote, so the page never shows the same words twice.
  quote: string;
}

export const Lead = ({ recommendation, quote }: LeadProps) => {
  return (
    <LeadFigure>
      <blockquote>
        <LeadQuote>
          {/* The marks are typography: the blockquote already says it is a
              quotation, so screen readers don't hear them read out. */}
          <QuoteMark aria-hidden="true" $opening>
            “
          </QuoteMark>
          {typeset(quote)}
          <QuoteMark aria-hidden="true" $opening={false}>
            ”
          </QuoteMark>
        </LeadQuote>
      </blockquote>
      {/* After the words, as a quotation is signed: the figure's last child. */}
      <Byline recommendation={recommendation} signature />
    </LeadFigure>
  );
};
