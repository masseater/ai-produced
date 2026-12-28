import { Schema } from "effect";
import { UiSchema } from "effect/ui";

/**
 * @hime5 wiki.home-message.home-message
 * @stability experimental
 */
export const HomeMessage = UiSchema.TaggedEnum({
  EditedQuery: { text: Schema.String },
  SubmittedQuery: {},
});
