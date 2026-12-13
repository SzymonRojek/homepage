import type { Block } from "../pagesData";
import { Inline } from "./Inline";
import { List, Table, Text } from "./styled";

interface BlocksProps {
  blocks: Block[];
  // The part's heading, which names its table (a part holds one at most).
  labelledBy?: string;
}

// A part's content: paragraphs, a list, or a table whose first column names
// each row. On phones a table's rows stack into cards, each cell under its
// column's name (data-label), as the case study's decisions table does.
export const Blocks = ({ blocks, labelledBy }: BlocksProps) => (
  <>
    {blocks.map((block, index) => {
      switch (block.kind) {
        case "text":
          return block.paragraphs.map((paragraph) => (
            <Text key={`${index}-${paragraph}`}>
              <Inline text={paragraph} />
            </Text>
          ));
        case "list":
          return (
            <List key={index}>
              {block.items.map((item) => (
                <li key={item}>
                  <Inline text={item} />
                </li>
              ))}
            </List>
          );
        case "table":
          return (
            <Table key={index} aria-labelledby={labelledBy}>
              <thead>
                <tr>
                  {block.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map(([name, ...cells]) => (
                  <tr key={name}>
                    <th scope="row">
                      <Inline text={name} />
                    </th>
                    {cells.map((cell, column) => (
                      <td key={column} data-label={block.columns[column + 1]}>
                        <Inline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          );
      }
    })}
  </>
);
