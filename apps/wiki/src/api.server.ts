import { createRouter } from "@workspace/start/api-router";

import { homeRoutes } from "#/home/index.server";
import { wikiPageRoutes } from "#/wiki-page/index.server";

/** @hime5 wiki.api-server.api */
export const api = createRouter("").use(homeRoutes).use(wikiPageRoutes);
