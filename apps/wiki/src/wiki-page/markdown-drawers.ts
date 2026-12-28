import { verbatim } from "@r_masseater/plover";
import { Code, Heading, Image, Link, List, Stack, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Match, pipe } from "effect";
import type { ListItem, List as MdastList, PhrasingContent } from "mdast";

import { resolveLink } from "./links.ts";
import type { Drawing, Drawn, NodeDrawers } from "./markdown-node.ts";
import { drawRow, drawTable } from "./markdown-table.ts";
import { pageHref } from "./page-href.ts";

const drawLink = <Msg>(
  drawing: Drawing<Msg>,
  href: string,
  children: readonly PhrasingContent[],
): Drawn<Msg> => {
  const { html } = drawing;
  const content = drawing.all(children);
  return Match.value(resolveLink({ href, currentPath: drawing.source })).pipe(
    Match.discriminatorsExhaustive("kind")({
      page: (page) => [Link(html, { href: pageHref(page) }).children(...content)],
      external: (link) => [Link(html, { href: link.href, external: true }).children(...content)],
    }),
  );
};

const drawItemChild = <Msg>(
  drawing: Drawing<Msg>,
  spread: boolean,
  child: ListItem["children"][number],
): Drawn<Msg> => {
  if (child.type === "paragraph" && !spread) {
    return drawing.all(child.children);
  }
  return drawing.all([child]);
};

const drawList = <Msg>(drawing: Drawing<Msg>, list: MdastList): Drawn<Msg> => {
  const { html } = drawing;
  const spread = list.spread === true;
  const items = pipe(
    list.children,
    Arr.map((item) => {
      const content = pipe(
        item.children,
        Arr.flatMap((child) => drawItemChild(drawing, spread, child)),
      );
      return html.li.children(...content);
    }),
  );
  if (list.ordered === true) {
    return [List(html.ol, { marker: "decimal" }).children(...items)];
  }
  return [List(html.ul, { marker: "disc" }).children(...items)];
};

/** @stability experimental */
export const nodeDrawers = <Msg>(drawing: Drawing<Msg>): NodeDrawers<Msg> => {
  const { html, all } = drawing;
  return {
    root: (root) => all(root.children),
    paragraph: (paragraph) => [Text(html.p).children(...all(paragraph.children))],
    heading: (heading) => [
      Heading(html, { level: heading.depth }).children(...all(heading.children)),
    ],
    text: ({ value }) => [verbatim(value)],
    emphasis: (emphasis) => [html.em.children(...all(emphasis.children))],
    strong: (strong) => [html.strong.children(...all(strong.children))],
    delete: (deleted) => [html.del.children(...all(deleted.children))],
    inlineCode: ({ value }) => [Code(html.code).children(verbatim(value))],
    code: ({ value }) => [Code(html.pre).children(verbatim(value))],
    break: () => [html.br],
    link: (link) => drawLink(drawing, link.url, link.children),
    linkReference: (reference) => all(reference.children),
    image: (image) => [Image(html, { src: image.url, alt: verbatim(image.alt ?? "") })],
    imageReference: ({ alt }) => [verbatim(alt ?? "")],
    list: (list) => drawList(drawing, list),
    listItem: (item) => [html.li.children(...all(item.children))],
    blockquote: (quote) => [Stack(html.blockquote, { gap: "sm" }).children(...all(quote.children))],
    table: (table) => drawTable(drawing, table.children),
    tableRow: (row) => drawRow(drawing, row, "body"),
    tableCell: (cell) => all(cell.children),
    thematicBreak: () => [html.hr],
    html: ({ value }) => [verbatim(value)],
    definition: () => [],
    footnoteDefinition: (definition) => all(definition.children),
    footnoteReference: ({ label }) => [html.sup.children(verbatim(`[${label ?? ""}]`))],
    yaml: () => [],
  };
};
