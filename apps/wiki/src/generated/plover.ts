/// <reference path="../../node_modules/.plover/site-config.d.ts" />

import type { ListPagesLive as server0, GetPageLive as server1 } from "#/content/content.server.ts";
import type { GetPage as service0 } from "#/content/get-page.ts";
import type { ListPages as service1 } from "#/content/list-pages.ts";
import type { WikiRoute as routes } from "#/routes.ts";
import type { SearchPages as service2 } from "#/search/search-pages.ts";
import type { SearchPagesLive as server2 } from "#/search/search.server.ts";

import type { app } from "#/app.ts";

/** @stability experimental */
export type { Register } from "@r_masseater/plover/register";

declare module "@r_masseater/plover/register" {
  interface Register {
    readonly remote: typeof service0 | typeof service1 | typeof service2;
    readonly server: typeof server0 | typeof server1 | typeof server2;
    readonly routes: typeof routes;
  }
}

/** @stability experimental */
export type App = typeof app;
