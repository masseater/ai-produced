import { Array as Arr, Option, Record, Schema, pipe } from "effect";
import frontMatter from "front-matter";

import type { WikiPage } from "./types.ts";

/** @hime5 wiki.pages-server.attributes */
const Attributes = Schema.Struct({
  title: Schema.optional(Schema.String),
  artist: Schema.optional(Schema.String),
  tags: Schema.String.pipe(Schema.Array, Schema.optional),
});

const decodeAttributes = Schema.decodeUnknownOption(Attributes);

/** @hime5 wiki.pages-server.sources */
const sources = import.meta.glob<string>("../../../../docs/wiki/{works/*/index,topics/*}.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** @hime5 wiki.pages-server.source-pattern */
const SOURCE_PATTERN =
  /\/docs\/wiki\/(?<source>(?<section>works|topics)\/(?<name>[^/]+?)(?:\/index)?\.md)$/u;

/** @hime5 wiki.pages-server.heading-pattern */
const HEADING_PATTERN = /^# (?<heading>.+)$/mu;

const sourceGroup = (path: string, name: string): Option.Option<string> =>
  Option.fromNullishOr(SOURCE_PATTERN.exec(path)).pipe(
    Option.flatMapNullishOr((match) => match.groups),
    Option.flatMapNullishOr((groups) => groups[name]),
  );

const headingOf = (body: string): Option.Option<string> =>
  Option.fromNullishOr(HEADING_PATTERN.exec(body)).pipe(
    Option.flatMapNullishOr((match) => match.groups),
    Option.flatMapNullishOr((groups) => groups["heading"]),
  );

const isSection = Schema.is(Schema.Literals(["works", "topics"]));

const toPage = ([path, raw]: readonly [string, string]): Option.Option<WikiPage> =>
  Option.all({
    section: sourceGroup(path, "section").pipe(Option.filter(isSection)),
    name: sourceGroup(path, "name"),
    source: sourceGroup(path, "source"),
  }).pipe(
    Option.map(({ section, name, source }) => {
      const { attributes, body } = frontMatter(raw);
      const decoded = decodeAttributes(attributes);
      return {
        slug: `${section}/${name}`,
        source,
        section,
        name,
        title: decoded.pipe(
          Option.flatMapNullishOr((value) => value.title),
          Option.orElse(() => headingOf(body)),
          Option.getOrElse(() => name),
        ),
        artist: decoded.pipe(
          Option.flatMapNullishOr((value) => value.artist),
          Option.getOrElse(() => ""),
        ),
        tags: decoded.pipe(
          Option.flatMapNullishOr((value) => value.tags),
          Option.getOrElse(() => []),
        ),
        body,
      };
    }),
  );

/** @hime5 wiki.pages-server.wiki-pages */
export const wikiPages: readonly WikiPage[] = pipe(
  Record.toEntries(sources),
  Arr.flatMap((entry) => Option.toArray(toPage(entry))),
);

export const findPage = (slug: string): Option.Option<WikiPage> =>
  Arr.findFirst(wikiPages, (page) => page.slug === slug);
