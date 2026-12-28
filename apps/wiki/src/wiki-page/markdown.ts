import { Array as Arr, Match, pipe } from "effect";
import type { Html } from "effect/ui/html";
import type { Nodes } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";

import { nodeDrawers } from "./markdown-drawers.ts";
import type { Drawn } from "./markdown-node.ts";

/** @hime5 wiki.markdown.parse-options */
const PARSE_OPTIONS = { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] };

const drawAll = <Msg>(html: Html.H<Msg>, source: string, nodes: readonly Nodes[]): Drawn<Msg> => {
  const drawers = nodeDrawers<Msg>({
    html,
    source,
    all: (children) => drawAll(html, source, children),
  });
  return pipe(
    nodes,
    Arr.flatMap((node) => Match.value(node).pipe(Match.discriminatorsExhaustive("type")(drawers))),
  );
};

/** @stability experimental */
export const drawMarkdown = <Msg>(
  html: Html.H<Msg>,
  page: Readonly<{ body: string; source: string }>,
): Drawn<Msg> => drawAll(html, page.source, fromMarkdown(page.body, PARSE_OPTIONS).children);
