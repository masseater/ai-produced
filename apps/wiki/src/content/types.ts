import { Schema } from "effect";

/** @hime5 wiki.types.section */
export const SectionSchema = Schema.Literals(["works", "topics"]);
export type Section = typeof SectionSchema.Type;

/** @hime5 wiki.types.page-summary */
export const PageSummarySchema = Schema.Struct({
  slug: Schema.String,
  section: SectionSchema,
  name: Schema.String,
  title: Schema.String,
  artist: Schema.String,
  tags: Schema.Array(Schema.String),
});
export type PageSummary = typeof PageSummarySchema.Type;

/** @hime5 wiki.types.wiki-page */
export const WikiPageSchema = Schema.Struct({
  ...PageSummarySchema.fields,
  source: Schema.String,
  body: Schema.String,
});
export type WikiPage = typeof WikiPageSchema.Type;
