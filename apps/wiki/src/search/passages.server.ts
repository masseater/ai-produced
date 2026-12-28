import { Array as Arr, Option, String as Str, pipe } from "effect";
import { fromMarkdown } from "mdast-util-from-markdown";

import { wikiPages } from "#/content/index.server.ts";
import type { WikiPage } from "#/content/index.ts";

import type { SearchHit } from "./search-pages.ts";

/** @hime5 wiki.passages-server.section-depth */
const SECTION_DEPTH = 2;

/** @hime5 wiki.passages-server.section-prefix */
const SECTION_PREFIX = "## ";

/** @hime5 wiki.passages-server.start-offset */
const START_OFFSET = 0;

/** @hime5 wiki.passages-server.next-boundary */
const NEXT_BOUNDARY = 1;

type Passage = Omit<SearchHit, "score">;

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

const startOffsetOf = (
  position: Readonly<{ start: Readonly<{ offset?: number | undefined }> }> | undefined,
): Option.Option<number> =>
  pipe(
    Option.fromUndefinedOr(position),
    Option.flatMap(({ start }) => Option.fromUndefinedOr(start.offset)),
  );

const sectionsOf = (body: string): readonly string[] => {
  const starts = pipe(
    fromMarkdown(body).children,
    Arr.filter((node) => node.type === "heading" && node.depth === SECTION_DEPTH),
    Arr.map((node) => startOffsetOf(node.position)),
    Arr.getSomes,
  );
  const boundaries = Arr.dedupe([START_OFFSET, ...starts, body.length]);
  return pipe(
    Arr.dropRight(boundaries, NEXT_BOUNDARY),
    Arr.map((start, index) => Str.slice(start, boundaries[index + NEXT_BOUNDARY])(body)),
    Arr.map(sectionText),
    Arr.filter(Str.isNonEmpty),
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

const partsOf = (section: string): readonly string[] =>
  pipe(
    Str.split(LINE_BREAK)(section),
    Arr.chop((lines) => {
      const [part, rest] = Arr.splitAt(lines, fittingLines(lines));
      return [Arr.join(part, LINE_BREAK), rest];
    }),
  );

const passagesOf = (page: WikiPage): readonly Passage[] =>
  pipe(
    sectionsOf(page.body),
    Arr.flatMap(partsOf),
    Arr.map((text, index) => ({
      id: `${page.slug}#${index}`,
      section: page.section,
      name: page.name,
      title: page.title,
      text,
    })),
  );

/** @hime5 wiki.passages-server.passages */
export const passages: readonly Passage[] = pipe(wikiPages, Arr.flatMap(passagesOf));
