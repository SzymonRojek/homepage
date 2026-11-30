import styled from "styled-components";
import { BigLineRow } from "../Section";

// A sentence of the title in its side's colour, whole: orange for code,
// green for testing, with no word picked out (the user, 2026-11-30; for a
// day each sentence was in the heading colour with its key words on a block
// of orange or mint). The bright orange and mint cannot be read on a white
// page, so the light theme takes a deeper shade of each, made for large
// text ("large": 3.4:1 and 3.3:1 on white, where large text needs 3:1); the
// dark theme takes the bright ones themselves.
export const Sentence = styled(BigLineRow)<{ $side: "code" | "test" }>`
  color: ${({ theme, $side }) =>
    $side === "code" ? theme.colors.dev.large : theme.colors.qa.large};
`;
