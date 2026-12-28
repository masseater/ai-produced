import { ownerSiteRun, servesPage } from "@r_masseater/cloudflare-site/run-tasks";
import { siteOgImage } from "@r_masseater/og-card/vite";
import { plover } from "@r_masseater/plover/vite";
import { defineConfig } from "vite-plus";

import { SITE, SITE_HOST } from "./src/site.ts";

/** @hime5 wiki.vite-config.origin */
const ORIGIN = `https://${SITE_HOST}`;

/** @hime5 wiki.vite-config.search-args */
const SEARCH_ARGS = encodeURIComponent('{"text":"低域が厚くて音圧が高い曲"}');

export default defineConfig({
  msch: {
    devDependencies: {
      "plover の oracle は組み上げた Worker を Miniflare で動かし、画面を Playwright で開く": {
        dependencies: ["miniflare", "playwright-core"],
      },
    },
  },
  run: ownerSiteRun([
    servesPage({ url: `${ORIGIN}/`, marker: SITE.name }),
    servesPage({ url: `${ORIGIN}/`, marker: `type="submit"` }),
    servesPage({ url: `${ORIGIN}/wiki/topics/repetition-aesthetics`, marker: "反復と快" }),
    servesPage({ url: `${ORIGIN}/og.png`, marker: "PNG" }),
    servesPage({ url: `${ORIGIN}/_api/SearchPages?args=${SEARCH_ARGS}`, marker: "score" }),
  ]),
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
