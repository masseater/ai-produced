import { Array as Arr, Option, Record, Schema, String as Str, pipe } from "effect";
import frontMatter from "front-matter";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString as textOf } from "mdast-util-to-string";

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

/** @hime5 wiki.pages-server.wiki-marker */
const WIKI_MARKER = "/docs/wiki/";

/** @hime5 wiki.pages-server.markdown-extension */
const MARKDOWN_EXTENSION = ".md";

/** @hime5 wiki.pages-server.index-suffix */
const INDEX_SUFFIX = "/index";

/** @hime5 wiki.pages-server.heading-depth */
const HEADING_DEPTH = 1;

/** @hime5 wiki.pages-server.start-index */
const START = 0;

/** @hime5 wiki.pages-server.path-parts */
const PATH_PARTS = 2;

const isSection = Schema.is(Schema.Literals(["works", "topics"]));

const withoutSuffix =
  (suffix: string) =>
  (value: string): string => {
    if (Str.endsWith(suffix)(value)) {
      return Str.slice(START, value.length - suffix.length)(value);
    }
    return value;
  };

const parseSource = (
  path: string,
): Option.Option<Readonly<{ section: "works" | "topics"; name: string; source: string }>> =>
  pipe(
    Str.lastIndexOf(WIKI_MARKER)(path),
    Option.map((index) => Str.slice(index + WIKI_MARKER.length)(path)),
    Option.filter(Str.endsWith(MARKDOWN_EXTENSION)),
    Option.flatMap((source) => {
      const segments = pipe(
        source,
        withoutSuffix(MARKDOWN_EXTENSION),
        withoutSuffix(INDEX_SUFFIX),
        Str.split("/"),
      );
      if (segments.length !== PATH_PARTS) {
        return Option.none();
      }
      const [section = "", name = ""] = segments;
      if (!isSection(section) || Str.isEmpty(name)) {
        return Option.none();
      }
      return Option.some({ section, name, source });
    }),
  );

const headingOf = (body: string): Option.Option<string> =>
  pipe(
    fromMarkdown(body).children,
    Arr.findFirst((node) => node.type === "heading" && node.depth === HEADING_DEPTH),
    Option.map((heading) => Str.trim(textOf(heading))),
    Option.filter(Str.isNonEmpty),
  );

const toPage = ([path, raw]: readonly [string, string]): Option.Option<WikiPage> =>
  parseSource(path).pipe(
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
