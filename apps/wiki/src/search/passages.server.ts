import { Array as Arr, String as Str, pipe } from "effect";
import type { Root } from "mdast";

import { wikiPages } from "#/content/index.server.ts";
import { parseMarkdown } from "#/content/index.ts";
import type { WikiPage } from "#/content/index.ts";

import { plainBlocks, startOf } from "./plain-blocks.server.ts";
import type { PlainBlock } from "./plain-blocks.server.ts";
import type { SearchHit } from "./search-pages.ts";

/** @hime5 wiki.passages-server.section-depth */
const SECTION_DEPTH = 2;

/** @hime5 wiki.passages-server.section-prefix */
const SECTION_PREFIX = "## ";

/** @hime5 wiki.passages-server.start-offset */
const START_OFFSET = 0;

/** @hime5 wiki.passages-server.next-boundary */
const NEXT_BOUNDARY = 1;

/** @hime5 wiki.passages-server.excerpt-length */
const EXCERPT_LENGTH = 160;

/** @hime5 wiki.passages-server.block-gap */
const BLOCK_GAP = " ";

/** @hime5 wiki.passages-server.passage */
type Passage = Readonly<{ hit: Omit<SearchHit, "score">; text: string }>;

/** @hime5 wiki.passages-server.slice */
type Slice = Readonly<{ start: number; source: string }>;

/** @hime5 wiki.passages-server.most-characters */
export const MOST_CHARACTERS = 2000;

/** @hime5 wiki.passages-server.line-break */
const LINE_BREAK = "\n";

const sectionText = (slice: string): string => {
  const trimmed = Str.trim(slice);
  if (Str.startsWith(SECTION_PREFIX)(trimmed)) {
    return Str.trim(Str.slice(SECTION_PREFIX.length)(trimmed));
  }
  return trimmed;
};

const slicesOf = (body: string, root: Root): readonly Slice[] => {
  const starts = pipe(
    root.children,
    Arr.filter((node) => node.type === "heading" && node.depth === SECTION_DEPTH),
    Arr.map(startOf),
    Arr.getSomes,
  );
  const boundaries = Arr.dedupe([START_OFFSET, ...starts, body.length]);
  return pipe(
    Arr.dropRight(boundaries, NEXT_BOUNDARY),
    Arr.map((start, index) => ({
      start,
      source: Str.slice(start, boundaries[index + NEXT_BOUNDARY])(body),
    })),
  );
};

const fittingLines = (lines: Arr.NonEmptyReadonlyArray<string>): number => {
  const [, lengths] = Arr.mapAccum(lines, START_OFFSET, (total, line) => {
    const length = total + line.length + LINE_BREAK.length;
    return [length, length];
  });
  const fitting = pipe(
    lengths,
    Arr.takeWhile((length) => length <= MOST_CHARACTERS),
  );
  return Math.max(fitting.length, NEXT_BOUNDARY);
};

const partsOf = (slice: Slice): readonly Slice[] => {
  const parts = pipe(
    Str.split(LINE_BREAK)(slice.source),
    Arr.chop((lines) => {
      const [part, rest] = Arr.splitAt(lines, fittingLines(lines));
      return [Arr.join(part, LINE_BREAK), rest];
    }),
  );
  const [, placed] = Arr.mapAccum(parts, slice.start, (start, source) => [
    start + source.length + LINE_BREAK.length,
    { start, source },
  ]);
  return placed;
};

const blocksOf = (
  blocks: readonly PlainBlock[],
  { start, source }: Slice,
): readonly PlainBlock[] => {
  const begun = pipe(
    blocks,
    Arr.filter((block) => block.start >= start && block.start < start + source.length),
  );
  if (Arr.isReadonlyArrayNonEmpty(begun)) {
    return begun;
  }
  return plainBlocks(parseMarkdown(source));
};

const excerptOf = (blocks: readonly PlainBlock[], slice: Slice): string =>
  pipe(
    blocksOf(blocks, slice),
    Arr.map(({ text }) => text),
    Arr.join(BLOCK_GAP),
    Str.slice(START_OFFSET, EXCERPT_LENGTH),
  );

const passagesOf = (page: WikiPage): readonly Passage[] => {
  const root = parseMarkdown(page.body);
  const blocks = plainBlocks(root);
  return pipe(
    slicesOf(page.body, root),
    Arr.flatMap(partsOf),
    Arr.map((slice) => ({ text: sectionText(slice.source), excerpt: excerptOf(blocks, slice) })),
    Arr.filter(({ text }) => Str.isNonEmpty(text)),
    Arr.map(({ text, excerpt }, index) => ({
      hit: {
        id: `${page.slug}#${index}`,
        section: page.section,
        name: page.name,
        title: page.title,
        excerpt,
      },
      text,
    })),
  );
};

/** @hime5 wiki.passages-server.passages */
export const passages: readonly Passage[] = pipe(wikiPages, Arr.flatMap(passagesOf));
