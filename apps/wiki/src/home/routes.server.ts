import { createRouter } from "@workspace/start/api-router";
import { t } from "elysia";

import { pageSummaries, searchPages } from "./search.server.ts";

/** @hime5 wiki.routes-server.max-query-length */
const MAX_QUERY_LENGTH = 200;

/** @hime5 wiki.routes-server.home-routes */
export const homeRoutes = createRouter("/api/pages")
  .get("/", () => pageSummaries)
  .get("/search", ({ query }) => searchPages(query.text), {
    query: t.Object({ text: t.String({ minLength: 1, maxLength: MAX_QUERY_LENGTH }) }),
  });

export type HomeRoutes = typeof homeRoutes;
