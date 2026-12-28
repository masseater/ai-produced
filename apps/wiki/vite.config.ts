import { siteOgImage } from "@r_masseater/og-card/vite";
import { plover } from "@r_masseater/plover/vite";
import { defineConfig } from "vite-plus";

import { SITE, SITE_HOST } from "./src/site.ts";

export default defineConfig({
  msch: {
    devDependencies: {
      "plover の oracle は組み上げた Worker を Miniflare で動かし、画面を Playwright で開く": {
        dependencies: ["miniflare", "playwright-core"],
      },
    },
  },
  run: {
    tasks: {
      deploy: { command: "alchemy deploy", cache: false },
      destroy: { command: "alchemy destroy", cache: false },
    },
  },
  plugins: [
    plover(),
    siteOgImage({
      name: SITE.name,
      description: SITE.description,
      host: SITE_HOST,
      paper: "#f7f5fb",
      ink: "#1e1a29",
      subtle: "#6f6880",
      face: "sans",
      ornament: "rule",
    }),
  ],
  test: { include: ["src/**/*.test.ts"] },
});
