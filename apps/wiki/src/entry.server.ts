import { server } from "@r_masseater/plover/worker";

import { passageIndexLayer } from "#/search/index.server.ts";

export const worker = server({ layer: passageIndexLayer });
