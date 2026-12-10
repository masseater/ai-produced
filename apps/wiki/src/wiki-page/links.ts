import { Option, String as Str, pipe } from "effect";

/** @hime5 wiki.links.origin */
const ORIGIN = "https://wiki.invalid";

/** @hime5 wiki.links.wiki-root */
const WIKI_ROOT = "/docs/wiki/";

/** @hime5 wiki.links.markdown-extension */
const MARKDOWN_EXTENSION = ".md";

/** @hime5 wiki.links.index-suffix */
const INDEX_SUFFIX = "/index";

/** @hime5 wiki.links.start-index */
const START = 0;

/** @hime5 wiki.links.path-parts */
const PATH_PARTS = 2;

/** @hime5 wiki.links.sections */
const SECTIONS: ReadonlySet<string> = new Set(["works", "topics"]);

/** @hime5 wiki.links.repository-blob */
const REPOSITORY_BLOB = "https://github.com/masseater/ai-produced/blob/main";

/** @hime5 wiki.links.resolved-link */
export type ResolvedLink =
  | Readonly<{ kind: "page"; section: string; name: string }>
  | Readonly<{ kind: "external"; href: string }>;

const withoutSuffix =
  (suffix: string) =>
  (value: string): string => {
    if (Str.endsWith(suffix)(value)) {
      return Str.slice(START, value.length - suffix.length)(value);
    }
    return value;
  };

const parsePagePath = (decoded: string): Option.Option<ResolvedLink> => {
  if (!Str.startsWith(WIKI_ROOT)(decoded) || !Str.endsWith(MARKDOWN_EXTENSION)(decoded)) {
    return Option.none();
  }
  const segments = pipe(
    Str.slice(WIKI_ROOT.length)(decoded),
    withoutSuffix(MARKDOWN_EXTENSION),
    withoutSuffix(INDEX_SUFFIX),
    Str.split("/"),
  );
  if (segments.length !== PATH_PARTS) {
    return Option.none();
  }
  const [section = "", name = ""] = segments;
  if (!SECTIONS.has(section) || Str.isEmpty(name)) {
    return Option.none();
  }
  return Option.some({ kind: "page", section, name } as const);
};

const pageOf = (pathname: string): Option.Option<ResolvedLink> =>
  Option.liftThrowable(decodeURIComponent)(pathname).pipe(Option.flatMap(parsePagePath));

export const resolveLink = ({
  href,
  currentPath,
}: Readonly<{ href: string; currentPath: string }>): ResolvedLink => {
  const url = new URL(href, `${ORIGIN}${WIKI_ROOT}${currentPath}`);
  return Option.some(url).pipe(
    Option.filter((candidate) => candidate.origin === ORIGIN),
    Option.match({
      onNone: (): ResolvedLink => ({ kind: "external", href }),
      onSome: (local) =>
        pageOf(local.pathname).pipe(
          Option.getOrElse((): ResolvedLink => ({
            kind: "external",
            href: `${REPOSITORY_BLOB}${local.pathname}`,
          })),
        ),
    }),
  );
};
