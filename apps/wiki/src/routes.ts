import { Schema } from "effect";
import { Route } from "effect/ui";

import { SectionSchema } from "#/content/index.ts";

/**
 * @hime5 wiki.routes.wiki-route
 * @stability experimental
 */
export const WikiRoute = Route.union({
  Home: Route.make("/"),
  Page: Route.make("/wiki/:section/:name", {
    params: { section: SectionSchema, name: Schema.String },
  }),
  NotFound: Route.make("/*"),
});
