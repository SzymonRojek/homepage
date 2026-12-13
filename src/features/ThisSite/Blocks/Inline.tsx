import { Fragment } from "react";
import { Code } from "./styled";

// Text with `backticks` round a file name, a command or a tag, shown as
// code. A lone backtick has no partner and stays as it is.
export const Inline = ({ text }: { text: string }) => {
  const parts = text.split(/`([^`]+)`/);

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <Code key={index}>{part}</Code>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
};
