import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import type { TableCell as MdastCell, TableRow as MdastRow } from "mdast";

import { messages } from "#/messages.ts";

import type { Drawing, Drawn } from "./markdown-node.ts";

/** @hime5 wiki.markdown-table.header-rows */
const HEADER_ROWS = 1;

/** @hime5 wiki.markdown-table.row-place */
type RowPlace = "head" | "body";

const drawCell = <Msg>(drawing: Drawing<Msg>, cell: MdastCell, place: RowPlace): Drawn<Msg> => {
  const content = drawing.all(cell.children);
  if (place === "head") {
    return [TableHead(drawing.html).children(...content)];
  }
  return [TableCell(drawing.html, { wrap: true }).children(...content)];
};

/** @stability experimental */
export const drawRow = <Msg>(drawing: Drawing<Msg>, row: MdastRow, place: RowPlace): Drawn<Msg> => {
  const cells = pipe(
    row.children,
    Arr.flatMap((cell) => drawCell(drawing, cell, place)),
  );
  return [TableRow(drawing.html).children(...cells)];
};

const drawRows = <Msg>(
  drawing: Drawing<Msg>,
  rows: readonly MdastRow[],
  place: RowPlace,
): Drawn<Msg> =>
  pipe(
    rows,
    Arr.flatMap((row) => drawRow(drawing, row, place)),
  );

/** @stability experimental */
export const drawTable = <Msg>(drawing: Drawing<Msg>, rows: readonly MdastRow[]): Drawn<Msg> => {
  const { html } = drawing;
  const [head, body] = Arr.splitAt(rows, HEADER_ROWS);
  return [
    Table(html, {
      label: messages.text("table"),
      children: [
        TableHeader(html).children(...drawRows(drawing, head, "head")),
        TableBody(html).children(...drawRows(drawing, body, "body")),
      ],
    }),
  ];
};
