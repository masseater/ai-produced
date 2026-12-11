import { Option, Schema, String as Str, pipe } from "effect";

import { SectionSchema, type Section } from "./types.ts";

/** @hime5 wiki.page-path.markdown-extension */
const MARKDOWN_EXTENSION = ".md";

/** @hime5 wiki.page-path.index-suffix */
const INDEX_SUFFIX = "/index";

/** @hime5 wiki.page-path.start-index */
const START = 0;

/** @hime5 wiki.page-path.path-parts */
const PATH_PARTS = 2;

const isSection = Schema.is(SectionSchema);

const stripSuffix =
  (suffix: string) =>
  (value: string): string =>
    Str.endsWith(suffix)(value) ? Str.slice(START, value.length - suffix.length)(value) : value;

const toPageTarget = (
  segments: readonly string[],
): Option.Option<Readonly<{ section: Section; name: string }>> => {
  if (segments.length !== PATH_PARTS) {
    return Option.none();
  }
  const [section, name = ""] = segments;
  if (!isSection(section) || Str.isEmpty(name)) {
    return Option.none();
  }
  return Option.some({ section, name });
};

export const parseWikiRelativePath = (
  relativePath: string,
): Option.Option<Readonly<{ section: Section; name: string }>> =>
  pipe(
    Option.some(relativePath),
    Option.filter(Str.endsWith(MARKDOWN_EXTENSION)),
    Option.map(stripSuffix(MARKDOWN_EXTENSION)),
    Option.map(stripSuffix(INDEX_SUFFIX)),
    Option.map(Str.split("/")),
    Option.flatMap(toPageTarget),
  );
