import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { PageSummarySchema } from "./types.ts";

/** @hime5 wiki.list-pages.most-pages */
const MOST_PAGES = 1000;

/** @stability experimental */
export class ListPages extends queryService<ListPages>()({
  access: publicAccess(),
  success: Schema.Array(PageSummarySchema),
  maxItems: MOST_PAGES,
  staleTime: "Infinity",
}) {}
