import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { SectionSchema } from "#/content/index.ts";

/** @hime5 wiki.search-pages.result-limit */
export const RESULT_LIMIT = 10;

/** @hime5 wiki.search-pages.max-query-length */
const MAX_QUERY_LENGTH = 200;

/** @hime5 wiki.search-pages.search-hit */
export const SearchHitSchema = Schema.Struct({
  id: Schema.String,
  section: SectionSchema,
  name: Schema.String,
  title: Schema.String,
  excerpt: Schema.String,
  score: Schema.Finite,
});
export type SearchHit = typeof SearchHitSchema.Type;

/** @hime5 wiki.search-pages.query-text */
const QueryText = Schema.NonEmptyString.check(Schema.isMaxLength(MAX_QUERY_LENGTH));

/** @stability experimental */
export class SearchPages extends queryService<SearchPages>()({
  access: publicAccess(),
  args: { text: QueryText },
  success: Schema.Array(SearchHitSchema),
  maxItems: RESULT_LIMIT,
  staleTime: "Infinity",
  limits: { timeout: "25 seconds" },
}) {}
