import { shown } from "@r_masseater/plover";
import { Heading, Link, Main, Prose, Text } from "@r_masseater/plover/ui";
import { Option, Schema } from "effect";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { GetPage, SectionSchema } from "#/content/index.ts";
import type { WikiPage as Page } from "#/content/index.ts";
import { messages } from "#/messages.ts";

import { drawMarkdown } from "./markdown.ts";

const pageView = <Msg>(html: Html.H<Msg>, found: Option.Option<Page>): View.Content<Msg> =>
  Option.match(found, {
    onNone: () =>
      html.div.children(
        Heading(html, { level: 1 }).children(messages.text("notFound")),
        Text(html.p).children(messages.text("notFoundDescription")),
      ),
    onSome: (page) => Prose(html.article).children(...drawMarkdown(html, page)),
  });

/** @stability experimental */
export const WikiPage = Html.component({
  name: "WikiPage",
  props: Schema.Struct({ section: SectionSchema, name: Schema.String }),
  model: Schema.Struct({}),
  message: Schema.Never,
  queries: {
    page: {
      query: GetPage,
      args: ({ props }) => ({ slug: `${props.section}/${props.name}` }),
    },
  },
}).make({
  init: () => ({}),
  update: (step) => step.model,
  view: (html) =>
    Main(html, { width: "lg", gap: "md" }).children(
      Link(html, { href: "/" }).children(messages.text("back")),
      shown(html, html.queries.page, (found) => pageView(html, found)),
    ),
});
