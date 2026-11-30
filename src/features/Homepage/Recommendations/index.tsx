import { useEffect, useRef, useState } from "react";
import {
  recommendations,
  recommendationsButtons,
  recommendationsFeatured,
  recommendationsHeading,
  recommendationsLead,
} from "../recommendationsData";
import { BandSection, SectionLabel } from "../Section";
import { Card } from "./Card";
import { Lead } from "./Lead";
import { useKeepInView } from "./useKeepInView";
import { List, More, ShowAll, Chevron } from "./styled";

const lead = recommendations.find(({ id }) => id === recommendationsLead.id)!;
const isFeatured = ({ id }: { id: string }) =>
  recommendationsFeatured.includes(id);
// The featured three first, then the other six, each part newest first.
const featured = recommendations.filter(isFeatured);
const rest = recommendations.filter((item) => !isFeatured(item));

const listId = "references-list";

// What people I worked with wrote, word for word (the user, 2026-11-30):
// one sentence large, Jim's, with no button of its own; three cards under
// it, each with who wrote it, one or two of their sentences and a button
// for the whole text; then a button that shows the other six, Jim's card
// among them. Everything is in the build's HTML from the start; the
// buttons only change what CSS shows.
export const Recommendations = () => {
  const [showAll, setShowAll] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const firstOfRest = useRef<HTMLLIElement>(null);
  // Set by a click on "Show all", so focus moves only then, never on load.
  const revealed = useRef(false);
  useKeepInView(button, showAll);

  // The six appear above the button, so a keyboard visitor would tab past
  // them into the footer: focus goes to the first of them instead, where a
  // screen reader starts reading it.
  useEffect(() => {
    if (showAll && revealed.current) {
      firstOfRest.current?.focus();
    }
    revealed.current = false;
  }, [showAll]);

  return (
    // The last section, on its own band (lavender; one step up in the dark
    // theme), after Skills on the page's colour; the footer meets it.
    // Its id is the section's name, as the top bar's link says it:
    // #references (it was #recommendations until 2026-11-30).
    <BandSection $band="quote" aria-labelledby="references">
      <SectionLabel id="references">{recommendationsHeading}</SectionLabel>
      <Lead recommendation={lead} quote={recommendationsLead.quote} />
      <List id={listId} aria-label="Recommendations from colleagues">
        {featured.map((item) => (
          <Card key={item.id} recommendation={item} shown />
        ))}
        {rest.map((item, index) => (
          <Card
            key={item.id}
            recommendation={item}
            shown={showAll}
            ref={index === 0 ? firstOfRest : undefined}
          />
        ))}
      </List>
      <More>
        <ShowAll
          ref={button}
          type="button"
          aria-expanded={showAll}
          aria-controls={listId}
          onClick={() => {
            revealed.current = !showAll;
            setShowAll(!showAll);
          }}
        >
          {showAll
            ? recommendationsButtons.showFewer
            : recommendationsButtons.showAll}
          <Chevron $expanded={showAll} aria-hidden="true" focusable="false" />
        </ShowAll>
      </More>
    </BandSection>
  );
};
