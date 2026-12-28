import { fileURLToPath } from "node:url";

import { verifyPloverApp } from "@r_masseater/plover/harness";
import { expect, test } from "vite-plus/test";

import { app } from "./app.ts";

/** @hime5 wiki.oracle.test.root */
const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** @hime5 wiki.oracle.test.oracle-timeout */
const ORACLE_TIMEOUT = 1_800_000;

/** @hime5 wiki.oracle.test.known-defects */
const KNOWN_DEFECTS = {
  SearchPages: "Miniflare has no Workers AI binding, so the embedding call dies",
};

test(
  "every service and every screen passes plover's oracle",
  () =>
    expect(
      verifyPloverApp({ root: ROOT, app, knownDefects: KNOWN_DEFECTS }),
    ).resolves.toBeUndefined(),
  ORACLE_TIMEOUT,
);
