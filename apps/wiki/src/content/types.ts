import { Schema } from "effect";

/** @hime5 wiki.types.section */
export const SectionSchema = Schema.Literals(["works", "topics"]);
export type Section = typeof SectionSchema.Type;

/** @hime5 wiki.types.page-summary */
export type PageSummary = Readonly<{
  slug: string;
  section: Section;
  name: string;
  title: string;
  artist: string;
  tags: readonly string[];
}>;

/** @hime5 wiki.types.wiki-page */
export type WikiPage = PageSummary & Readonly<{ source: string; body: string }>;
