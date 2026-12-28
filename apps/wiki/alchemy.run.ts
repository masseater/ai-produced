import { Workers } from "@alchemy.run/cloudflare";
import type { InferEnv } from "@alchemy.run/cloudflare";
import { tracedStackProps } from "@r_masseater/cloudflare-site/traced-providers";
import { website } from "@r_masseater/plover/stack";
import { Stack } from "alchemy";
import { Effect } from "effect";

import { APP_NAME, PREFIX, requireAppPrefix } from "./alchemy.app-name.ts";
import { SITE_HOST } from "./src/site.ts";

/** @hime5 wiki.alchemy-run.wiki */
const wiki = website("Wiki", {
  name: `${PREFIX}web`,
  domain: SITE_HOST,
  workersDev: false,
  env: { AI: Workers.AI() },
  limits: { cpuMs: 1000 },
});

export type WikiEnv = InferEnv<typeof wiki>;

export default Stack(
  APP_NAME,
  tracedStackProps(),
  Effect.gen(function* stack() {
    const { url } = yield* wiki;
    yield* requireAppPrefix;
    return { url };
  }),
);
