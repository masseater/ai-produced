import { hrefOf } from "@r_masseater/plover/ui";

import type { Section } from "#/content/index.ts";
import { WikiRoute } from "#/routes.ts";

/** @stability experimental */
export const pageHref = ({
  section,
  name,
}: Readonly<{ section: Section; name: string }>): ReturnType<typeof hrefOf<typeof WikiRoute>> =>
  hrefOf(WikiRoute, WikiRoute.Page({ params: { section, name } }));
