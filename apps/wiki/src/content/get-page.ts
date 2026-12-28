import { publicAccess, queryService } from "@r_masseater/plover";
import { Schema } from "effect";

import { WikiPageSchema } from "./types.ts";

/** @stability experimental */
export class GetPage extends queryService<GetPage>()({
  access: publicAccess(),
  args: { slug: Schema.String },
  success: Schema.Option(WikiPageSchema),
  staleTime: "Infinity",
}) {}
