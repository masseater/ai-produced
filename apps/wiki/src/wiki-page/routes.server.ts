import { createRouter } from "@workspace/start/api-router";
import { Option } from "effect";
import { t } from "elysia";

import { findPage } from "#/content/index.server";

/** @hime5 wiki.routes-server.not-found */
const NOT_FOUND = 404;

/** @hime5 wiki.routes-server.wiki-page-routes */
export const wikiPageRoutes = createRouter("/api/page").get(
  "/",
  ({ query, status }) =>
    Option.match(findPage(query.slug), {
      onNone: () => status(NOT_FOUND, "not found"),
      onSome: (page) => page,
    }),
  { query: t.Object({ slug: t.String() }) },
);

export type WikiPageRoutes = typeof wikiPageRoutes;
