import { Option, String as Str, pipe } from "effect";

import { parseWikiRelativePath } from "#/content";
import type { Section } from "#/content";

/** @hime5 wiki.links.origin */
const ORIGIN = "https://wiki.invalid";

/** @hime5 wiki.links.wiki-root */
const WIKI_ROOT = "/docs/wiki/";

/** @hime5 wiki.links.repository-blob */
const REPOSITORY_BLOB = "https://github.com/masseater/ai-produced/blob/main";

/** @hime5 wiki.links.resolved-link */
export type ResolvedLink =
  | Readonly<{ kind: "page"; section: Section; name: string }>
  | Readonly<{ kind: "external"; href: string }>;

const parsePagePath = (decoded: string): Option.Option<ResolvedLink> =>
  pipe(
    Option.some(decoded),
    Option.filter(Str.startsWith(WIKI_ROOT)),
    Option.map(Str.slice(WIKI_ROOT.length)),
    Option.flatMap(parseWikiRelativePath),
    Option.map(({ section, name }): ResolvedLink => ({ kind: "page", section, name })),
  );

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
