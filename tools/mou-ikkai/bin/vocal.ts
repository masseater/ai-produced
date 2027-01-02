import { start } from "@r_masseater/node-repo/command";

import manifest from "#package.json" with { type: "json" };

const { vocalCommand: command } = await import("#/render-vocal/index.ts");

start(manifest, { command });
