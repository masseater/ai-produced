import { defineConfig } from "@r_masseater/msch";

export default defineConfig({
  msch: {
    usage: { endpoint: "https://telemetry.masseater.dev" },
    workspaceGroups: ["songs"],
  },
  fallow: {
    production: true,
    ignorePatterns: ["tools/openutau-render"],
    overrides: [{ files: ["**/generated/**"], rules: { "unused-enum-member": "off" } }],
    rules: { "coverage-gaps": "off" },
  },
  skills: {
    "cloudflare/skills": {
      commit: "632f781b4a1f889050af7dbf70e83375135ba1ad",
      root: "skills",
      skills: ["cloudflare", "workers-best-practices"],
    },
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
    "feature-sliced/skills": {
      commit: "1907d6c538d36724c3b36489660b561ba2e2e2bb",
      skills: ["feature-sliced-design"],
    },
    "GoogleChrome/modern-web-guidance": {
      commit: "f86bda736bdb4cf7391e097b74adb0c2c8b700d0",
      root: "skills",
      skills: ["modern-web-guidance"],
    },
    "mkosir/typescript-style-guide": {
      commit: "170074a0df9b07f4a4a78e3596ec1edf06a14da7",
      root: "skills",
      skills: ["typescript-discriminated-unions", "typescript-variables"],
    },
    "obra/superpowers": {
      commit: "522986dabe61efd8bee711a6ffe30df679cf6195",
      root: "skills",
      skills: ["systematic-debugging", "verification-before-completion"],
    },
    "./docs/skills": { skills: "all" },
  },
});
