import { Option } from "effect";

/** @hime5 wiki.links.origin */
const ORIGIN = "https://wiki.invalid";

/** @hime5 wiki.links.wiki-root */
const WIKI_ROOT = "/docs/wiki/";

/** @hime5 wiki.links.page-pattern */
const PAGE_PATTERN = /^\/docs\/wiki\/(?<section>works|topics)\/(?<name>[^/]+?)(?:\/index)?\.md$/u;

/** @hime5 wiki.links.repository-blob */
const REPOSITORY_BLOB = "https://github.com/masseater/ai-produced/blob/main";

/** @hime5 wiki.links.resolved-link */
export type ResolvedLink =
  | Readonly<{ kind: "page"; section: string; name: string }>
  | Readonly<{ kind: "external"; href: string }>;

const pageOf = (pathname: string): Option.Option<ResolvedLink> =>
  Option.liftThrowable(decodeURIComponent)(pathname).pipe(
    Option.flatMapNullishOr((decoded) => PAGE_PATTERN.exec(decoded)),
    Option.flatMapNullishOr((match) => match.groups),
    Option.flatMap((groups) =>
      Option.all({
        section: Option.fromNullishOr(groups["section"]),
        name: Option.fromNullishOr(groups["name"]),
      }),
    ),
    Option.map(({ section, name }) => ({ kind: "page", section, name }) as const),
  );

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
