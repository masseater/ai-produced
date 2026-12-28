import { shownList, verbatim } from "@r_masseater/plover";
import { Heading, List, Main } from "@r_masseater/plover/ui";
import { Array as Arr, Boolean as Bool, Option, Schema, String as Str, pipe } from "effect";
import { Html } from "effect/ui/html";

import { ListPages } from "#/content/index.ts";
import { messages } from "#/messages.ts";
import { SearchPages } from "#/search/index.ts";
import { SITE } from "#/site.ts";

import { HomeMessage } from "./home-message.ts";
import { hitItem, pageItem, searchForm } from "./home-parts.ts";

/** @hime5 wiki.home-page.no-query */
const NO_QUERY = "";

/** @stability experimental */
export const HomePage = Html.component({
  name: "HomePage",
  model: Schema.Struct({ draft: Schema.String, query: Schema.String }),
  message: HomeMessage,
  queries: {
    pages: { query: ListPages, args: () => ({}) },
    hits: {
      query: SearchPages,
      args: ({ model }) =>
        pipe(
          Option.liftPredicate(model.query, Str.isNonEmpty),
          Option.map((text) => ({ text })),
          Option.getOrUndefined,
        ),
    },
  },
}).make({
  init: () => ({ draft: NO_QUERY, query: NO_QUERY }),
  update: {
    EditedQuery: (step, { text }) => step.evolve({ draft: text }),
    SubmittedQuery: (step) => step.evolve({ query: Str.trim(step.model.draft) }),
  },
  view: (html, model) => {
    const results = Bool.match(Str.isEmpty(model.query), {
      onTrue: () =>
        shownList(html, html.queries.pages, {
          empty: messages.text("noPages"),
          ready: (pages) =>
            List(html.ul, { gap: "xs" }).children(
              pipe(
                pages,
                Arr.map((page) => pageItem(html, page)),
              ),
            ),
        }),
      onFalse: () =>
        shownList(html, html.queries.hits, {
          empty: messages.text("noHits"),
          ready: (hits) =>
            List(html.ol, { gap: "md" }).children(
              pipe(
                hits,
                Arr.map((hit) => hitItem(html, hit)),
              ),
            ),
        }),
    });
    return Main(html, { width: "md", gap: "lg" }).children(
      Heading(html, { level: 1 }).children(verbatim(SITE.name)),
      searchForm(html, model.draft),
      results,
    );
  },
});
