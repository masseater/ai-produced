import { start } from "@r_masseater/node-repo/command";

import manifest from "#package.json" with { type: "json" };

const { auditionCommand: command } = await import("#/audition-mix/index.ts");

start(manifest, { command });
