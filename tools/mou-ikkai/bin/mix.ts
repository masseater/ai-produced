import { start } from "@r_masseater/node-repo/command";

import manifest from "#package.json" with { type: "json" };

const { mixCommand: command } = await import("#/mix-song/index.ts");

start(manifest, { command });
