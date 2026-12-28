import { Array as Arr, Option, String as Str, pipe } from "effect";
import type { Nodes, Root } from "mdast";
import { toString as textOf } from "mdast-util-to-string";

/** @hime5 wiki.plain-blocks-server.written-blocks */
const WRITTEN_BLOCKS = ["paragraph", "heading", "tableCell", "code"];

/** @hime5 wiki.plain-blocks-server.block */
export type PlainBlock = Readonly<{ start: number; text: string }>;

export const startOf = (node: Nodes): Option.Option<number> =>
  pipe(
    Option.fromUndefinedOr(node.position),
    Option.flatMap(({ start }) => Option.fromUndefinedOr(start.offset)),
  );

const blocksIn = (node: Nodes): readonly PlainBlock[] => {
  if (Arr.contains(WRITTEN_BLOCKS, node.type)) {
    const text = Str.trim(textOf(node, { includeHtml: false }));
    return pipe(
      startOf(node),
      Option.map((start) => ({ start, text })),
      Option.toArray,
    );
  }
  if ("children" in node) {
    return pipe(node.children, Arr.flatMap(blocksIn));
  }
  return [];
};

export const plainBlocks = (root: Root): readonly PlainBlock[] =>
  pipe(
    blocksIn(root),
    Arr.filter(({ text }) => Str.isNonEmpty(text)),
  );
