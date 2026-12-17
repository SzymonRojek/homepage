import { ScrollUpLink, ScrollUpIcon } from "./styled";

// A round link back to the top at the end of the footer's last row, where
// the GitHub and LinkedIn icons used to be, and the page's only way back
// since the floating button went (see styled.ts). Icon only, as the
// reference's is, so the row ends on a shape rather than on words; it is
// named for screen readers instead.
export const ScrollUp = () => (
  <ScrollUpLink href="#top" aria-label="Back to top">
    <ScrollUpIcon viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 14.5 12 9l5.5 5.5" />
    </ScrollUpIcon>
  </ScrollUpLink>
);
