import { Array as Arr, Effect, Struct, pipe } from "effect";

import { GetPage } from "./get-page.ts";
import { ListPages } from "./list-pages.ts";
import { findPage, wikiPages } from "./pages.server.ts";

/**
 * @hime5 wiki.content-server.list-pages-live
 * @stability experimental
 */
export const ListPagesLive = ListPages.toLayer(
  Effect.succeed(() =>
    Effect.succeed(
      pipe(
        wikiPages,
        Arr.map((page) => Struct.omit(page, ["body", "source"])),
      ),
    ),
  ),
);

/**
 * @hime5 wiki.content-server.get-page-live
 * @stability experimental
 */
export const GetPageLive = GetPage.toLayer(
  Effect.succeed(({ slug }: Readonly<{ slug: string }>) => Effect.succeed(findPage(slug))),
);
