import { shownList, verbatim } from "@r_masseater/plover";
import {
  Button,
  Cluster,
  FilterForm,
  Heading,
  Input,
  Link,
  List,
  Main,
  Stack,
  Text,
} from "@r_masseater/plover/ui";
import { Array as Arr, Schema, String as Str, pipe } from "effect";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { ListPages } from "#/content/index.ts";
import type { PageSummary } from "#/content/index.ts";
import { messages } from "#/messages.ts";
import { SearchPages } from "#/search/index.ts";
import type { SearchHit } from "#/search/index.ts";
import { SITE } from "#/site.ts";
import { pageHref } from "#/wiki-page/index.ts";

import { HomeMessage } from "./home-message.ts";

/** @hime5 wiki.home-page.excerpt-length */
const EXCERPT_LENGTH = 160;

/** @hime5 wiki.home-page.start */
const START = 0;

/** @hime5 wiki.home-page.no-query */
const NO_QUERY = "";

const pageItem = <Msg>(html: Html.H<Msg>, page: PageSummary): View.Content<Msg> =>
  Cluster(html.li, { gap: "sm" })
    .key(page.slug)
    .children(
      Link(html, { href: pageHref(page) }).children(verbatim(page.title)),
      Text(html.span, { quiet: true, size: "sm" }).children(verbatim(page.artist)),
    );

const hitItem = <Msg>(html: Html.H<Msg>, hit: SearchHit): View.Content<Msg> =>
  Stack(html.li, { gap: "xs" })
    .key(hit.id)
    .children(
      Link(html, { href: pageHref(hit) }).children(verbatim(hit.title)),
      Text(html.p, { quiet: true, size: "sm" }).children(
        verbatim(Str.slice(START, EXCERPT_LENGTH)(hit.text)),
      ),
    );

export const HomePage = Html.component({
  name: "HomePage",
  model: Schema.Struct({ draft: Schema.String, query: Schema.String }),
  message: HomeMessage,
  queries: {
    pages: { query: ListPages, args: () => ({}) },
    hits: {
      query: SearchPages,
      args: ({ model }) => (Str.isEmpty(model.query) ? undefined : { text: model.query }),
    },
  },
}).make({
  init: () => ({ draft: NO_QUERY, query: NO_QUERY }),
  update: {
    EditedQuery: (step, { text }) => step.evolve({ draft: text }),
    SubmittedQuery: (step) => step.evolve({ query: Str.trim(step.model.draft) }),
  },
  view: (html, model) => {
    const results = Str.isEmpty(model.query)
      ? shownList(html, html.queries.pages, {
          empty: messages.text("noPages"),
          ready: (pages) =>
            List(html.ul, { gap: "xs" }).children(
              pipe(
                pages,
                Arr.map((page) => pageItem(html, page)),
              ),
            ),
        })
      : shownList(html, html.queries.hits, {
          empty: messages.text("noHits"),
          ready: (hits) =>
            List(html.ol, { gap: "md" }).children(
              pipe(
                hits,
                Arr.map((hit) => hitItem(html, hit)),
              ),
            ),
        });
    return Main(html, { width: "md", gap: "lg" }).children(
      Heading(html, { level: 1 }).children(verbatim(SITE.name)),
      FilterForm(html, {
        onSubmit: HomeMessage.SubmittedQuery(),
        children: [
          Input(html, {
            label: messages.text("searchLabel"),
            autocomplete: "off",
            kind: "search",
            name: "text",
            value: model.draft,
            placeholder: messages.text("searchPlaceholder"),
            onUpdate: (text) => HomeMessage.EditedQuery({ text }),
          }),
          Button(html).attr("type", "submit").children(messages.text("search")),
        ],
      }),
      results,
    );
  },
});
