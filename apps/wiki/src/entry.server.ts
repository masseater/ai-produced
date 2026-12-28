import { server } from "@r_masseater/plover/worker";

import { passageIndexLayer } from "#/search/index.server.ts";

/**
 * @hime5 wiki.entry.worker
 * @stability experimental
 */
export const worker = server({ layer: passageIndexLayer });
