import { verbatim } from "@r_masseater/plover";
import {
  Code,
  Heading,
  Image,
  Link,
  List,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from "@r_masseater/plover/ui";
import { Array as Arr, Match, Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Nodes, Parents, PhrasingContent, RootContent, TableRow as MdastRow } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";

import { messages } from "#/messages.ts";

import { resolveLink } from "./links.ts";
import { pageHref } from "./page-href.ts";

/** @hime5 wiki.markdown.content */
type Drawn<Msg> = View.Children<Msg, never>;

/** @hime5 wiki.markdown.heading-levels */
const HEADING_LEVELS = [1, 2, 3, 4, 5, 6] as const;

/** @hime5 wiki.markdown.deepest-level */
const DEEPEST_LEVEL = 6;

/** @hime5 wiki.markdown.header-rows */
const HEADER_ROWS = 1;

/** @hime5 wiki.markdown.parse-options */
const PARSE_OPTIONS = { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] };

/** @hime5 wiki.markdown.context */
type Context<Msg> = Readonly<{ html: Html.H<Msg>; source: string }>;

const levelOf = (depth: number): (typeof HEADING_LEVELS)[number] =>
  pipe(
    HEADING_LEVELS,
    Arr.findFirst((level) => level === depth),
    Option.getOrElse(() => DEEPEST_LEVEL),
  );

const drawAll = <Msg>(context: Context<Msg>, nodes: readonly Nodes[]): Drawn<Msg> =>
  Arr.flatMap(nodes, (node) => draw(context, node));

const childrenOf = <Msg>(context: Context<Msg>, node: Parents): Drawn<Msg> =>
  drawAll(context, node.children);

const drawLink = <Msg>(
  context: Context<Msg>,
  href: string,
  children: readonly PhrasingContent[],
): Drawn<Msg> => {
  const { html } = context;
  const content = drawAll(context, children);
  return Match.value(resolveLink({ href, currentPath: context.source })).pipe(
    Match.discriminatorsExhaustive("kind")({
      page: ({ section, name }) => [
        Link(html, { href: pageHref({ section, name }) }).children(...content),
      ],
      external: (link) => [Link(html, { href: link.href, external: true }).children(...content)],
    }),
  );
};

const drawRow = <Msg>(context: Context<Msg>, row: MdastRow, head: boolean): Drawn<Msg> => {
  const { html } = context;
  return [
    TableRow(html).children(
      ...Arr.map(row.children, (cell) => {
        const content = childrenOf(context, cell);
        return head
          ? TableHead(html).children(...content)
          : TableCell(html, { wrap: true }).children(...content);
      }),
    ),
  ];
};

const drawTable = <Msg>(context: Context<Msg>, rows: readonly MdastRow[]): Drawn<Msg> => {
  const { html } = context;
  const [head, body] = Arr.splitAt(rows, HEADER_ROWS);
  return [
    Table(html, {
      label: messages.text("table"),
      children: [
        TableHeader(html).children(...Arr.flatMap(head, (row) => drawRow(context, row, true))),
        TableBody(html).children(...Arr.flatMap(body, (row) => drawRow(context, row, false))),
      ],
    }),
  ];
};

const draw = <Msg>(context: Context<Msg>, node: Nodes): Drawn<Msg> => {
  const { html } = context;
  return Match.value(node).pipe(
    Match.discriminatorsExhaustive("type")({
      root: (root) => childrenOf(context, root),
      paragraph: (paragraph) => [Text(html.p).children(...childrenOf(context, paragraph))],
      heading: (heading) => [
        Heading(html, { level: levelOf(heading.depth) }).children(...childrenOf(context, heading)),
      ],
      text: ({ value }) => [verbatim(value)],
      emphasis: (emphasis) => [html.em.children(...childrenOf(context, emphasis))],
      strong: (strong) => [html.strong.children(...childrenOf(context, strong))],
      delete: (deleted) => [html.del.children(...childrenOf(context, deleted))],
      inlineCode: ({ value }) => [Code(html.code).children(verbatim(value))],
      code: ({ value }) => [Code(html.pre).children(verbatim(value))],
      break: () => [html.br],
      link: (link) => drawLink(context, link.url, link.children),
      linkReference: (reference) => childrenOf(context, reference),
      image: (image) => [Image(html, { src: image.url, alt: verbatim(image.alt ?? "") })],
      imageReference: ({ alt }) => [verbatim(alt ?? "")],
      list: (list) => [
        List(list.ordered === true ? html.ol : html.ul, {
          marker: list.ordered === true ? "decimal" : "disc",
        }).children(
          ...Arr.map(list.children, (item) =>
            html.li.children(
              ...Arr.flatMap(item.children, (child) =>
                child.type === "paragraph" && list.spread !== true
                  ? childrenOf(context, child)
                  : draw(context, child),
              ),
            ),
          ),
        ),
      ],
      listItem: (item) => [html.li.children(...childrenOf(context, item))],
      blockquote: (quote) => [
        Stack(html.blockquote, { gap: "sm" }).children(...childrenOf(context, quote)),
      ],
      table: (table) => drawTable(context, table.children),
      tableRow: (row) => drawRow(context, row, false),
      tableCell: (cell) => childrenOf(context, cell),
      thematicBreak: () => [html.hr],
      html: ({ value }) => [verbatim(value)],
      definition: () => [],
      footnoteDefinition: (definition) => childrenOf(context, definition),
      footnoteReference: ({ label }) => [html.sup.children(verbatim(`[${label ?? ""}]`))],
      yaml: () => [],
    }),
  );
};

export const drawMarkdown = <Msg>(
  html: Html.H<Msg>,
  page: Readonly<{ body: string; source: string }>,
): Drawn<Msg> =>
  drawAll(
    { html, source: page.source },
    fromMarkdown(page.body, PARSE_OPTIONS).children satisfies readonly RootContent[],
  );
