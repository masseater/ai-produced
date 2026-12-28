import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Nodes } from "mdast";

/** @stability experimental */
export type Drawn<Msg> = View.Children<Msg, never>;

/** @stability experimental */
export type Drawing<Msg> = Readonly<{
  html: Html.H<Msg>;
  source: string;
  all: (nodes: readonly Nodes[]) => Drawn<Msg>;
}>;

/** @stability experimental */
export type NodeDrawers<Msg> = {
  readonly [Type in Nodes["type"]]: (node: Extract<Nodes, Readonly<{ type: Type }>>) => Drawn<Msg>;
};
