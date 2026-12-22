import { cargoTask, cargoTestTask } from "@workspace/crate-tasks/tasks";
import { defineConfig } from "vite-plus";

export default defineConfig({
  run: {
    tasks: {
      verify: { command: [], dependsOn: ["cargo"] },
      cargo: cargoTask({ crate: "stem-repro", root: `${import.meta.dirname}/../..` }),
      "cargo-test": cargoTestTask({ crate: "stem-repro", root: `${import.meta.dirname}/../..` }),
    },
  },
});
